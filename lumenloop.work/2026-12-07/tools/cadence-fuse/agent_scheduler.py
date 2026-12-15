"""Generic agent scheduling and execution framework.

Replaces 32+ duplicate functions (4 per agent × 8 agents) with a single
data-driven implementation.
"""

from __future__ import annotations
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .agent_config import AgentConfig
from .utils import (
    load_json_object,
    write_json,
    utc_now_iso,
    log_diag,
    to_int,
    _snippet,
    parse_iso_datetime,
)


# Retry behaviour for required-output agents (proposal 2294-2).
# After a failed_missing_output, retry after this many loops (instead of the
# full interval) until the attempt cap is reached.
_REQUIRED_RETRY_BACKOFF_LOOPS: int = 3
_REQUIRED_MAX_RETRIES: int = 3


class AgentScheduler:
    """Manages scheduling and execution of periodic agents.
    
    Provides a unified interface for:
    - Checking if agent should run based on loop interval
    - Executing agent via tmux
    - Loading/saving agent run state
    """
    
    def __init__(self, agents: list[AgentConfig]):
        """Initialize scheduler with agent configurations.
        
        Args:
            agents: List of AgentConfig instances to manage
        """
        self.agents = {agent.name: agent for agent in agents}
    
    def should_run(self, agent: AgentConfig, current_loop: int) -> tuple[bool, int]:
        """Determine if agent should run based on loop interval.
        
        Args:
            agent: Agent configuration
            current_loop: Current loop number
            
        Returns:
            Tuple of (should_run: bool, loops_since_last: int)
        """
        state = self.load_state(agent)
        # Most scheduled agents record ``last_loop``. Librarian's own runner
        # currently writes ``last_run_loop`` after it completes, which can
        # overwrite the scheduler's merged ``last_loop`` field. Accept both
        # names here so cadence enforcement matches the status-page reader and
        # Librarian does not relaunch every Lumen loop.
        last_loop = to_int(
            state.get("last_loop", state.get("last_run_loop")), 0, minimum=0
        )
        if last_loop > current_loop:
            # A damaged or accidentally fixture-written state must not suppress
            # an agent for hundreds of thousands of real loops. Treat it as
            # having no trustworthy cadence boundary; the next dispatch will
            # replace the bad value with the current loop.
            log_diag(
                f"{agent.name}: invalid future last_loop={last_loop} "
                f"> current_loop={current_loop}; scheduling from zero"
            )
            last_loop = 0

        if agent.required_outputs:
            if state.get("last_status") == "running":
                # A required-output agent has already been launched and is
                # still inside its artifact reconciliation window. Do not
                # launch a duplicate tmux session just because normal cadence
                # is still measured from the last confirmed success.
                loops_since = current_loop - last_loop
                return False, loops_since

            if state.get("last_status") == "failed_missing_output":
                retry_count = to_int(state.get("retry_count"), 0, minimum=0)
                if retry_count < _REQUIRED_MAX_RETRIES:
                    # Short backoff from the failed attempt loop.
                    loops_since = current_loop - last_loop
                    return loops_since >= _REQUIRED_RETRY_BACKOFF_LOOPS, loops_since
                else:
                    log_diag(
                        f"{agent.name}: retry_count={retry_count} >= max={_REQUIRED_MAX_RETRIES}; "
                        "retries exhausted — escalation needed; falling back to full cadence"
                    )
            # Normal cadence measured from last confirmed success.
            # Fall back to last_loop for state files that pre-date this field.
            success_loop = state.get("last_success_loop")
            base_loop = to_int(
                success_loop if success_loop is not None else last_loop, 0, minimum=0
            )
            loops_since = current_loop - base_loop
            return loops_since >= agent.interval_loops, loops_since

        loops_since = current_loop - last_loop
        should_run = loops_since >= agent.interval_loops
        return should_run, loops_since
    
    def execute_agent(
        self,
        agent: AgentConfig,
        loop: int,
        timeout: int = 3600,
    ) -> tuple[bool, str]:
        """Execute agent via tmux command.
        
        Args:
            agent: Agent configuration
            loop: Current loop number (for logging)
            timeout: Command timeout in seconds
            
        Returns:
            Tuple of (success: bool, detail: str)
        """
        command = agent.tmux_command()
        log_diag(f"{agent.name}: executing command")
        
        try:
            completed = subprocess.run(
                command,
                shell=True,
                cwd=agent.root_path,
                check=False,
                text=True,
                capture_output=True,
                timeout=timeout,
            )
            
            out = _snippet(completed.stdout)
            err = _snippet(completed.stderr)
            
            if out:
                log_diag(f"{agent.name}: stdout={out}")
            if err:
                log_diag(f"{agent.name}: stderr={err}")
            
            if completed.returncode == 0:
                log_diag(f"{agent.name}: OK returncode=0")
                return True, "ok"
            else:
                log_diag(f"{agent.name}: FAIL returncode={completed.returncode}")
                return False, f"returncode={completed.returncode}"
                
        except subprocess.TimeoutExpired:
            log_diag(f"{agent.name}: TIMEOUT after {timeout}s")
            return False, f"timeout after {timeout}s"
        except Exception as exc:
            log_diag(f"{agent.name}: exception {exc}")
            return False, str(exc)
    
    def load_state(self, agent: AgentConfig) -> dict[str, Any]:
        """Load agent's run state from disk.
        
        Args:
            agent: Agent configuration
            
        Returns:
            State dictionary (empty dict if file missing/invalid)
        """
        state = load_json_object(agent.state_path)
        return state if isinstance(state, dict) else {}
    
    def save_state(self, agent: AgentConfig, state: dict[str, Any]) -> None:
        """Save agent's run state to disk.
        
        Args:
            agent: Agent configuration
            state: State dictionary to persist
        """
        write_json(agent.state_path, state)
    
    def update_state(
        self,
        agent: AgentConfig,
        loop: int,
        success: bool,
        detail: str,
        extra_fields: dict[str, Any] | None = None,
    ) -> None:
        """Update agent state after execution.
        
        Args:
            agent: Agent configuration
            loop: Loop number when agent ran
            success: Whether execution succeeded
            detail: Execution detail/error message
            extra_fields: Optional additional fields to store (e.g., pressure_ratio)
        """
        if success and agent.required_outputs:
            last_status = "running"
        elif success:
            last_status = "success"
        else:
            last_status = "failed_launch"

        state = {
            "last_run_at": utc_now_iso(),
            "last_loop": loop,
            "last_status": last_status,
            "last_detail": detail,
        }

        if success and agent.required_outputs:
            state["dispatched_at"] = state["last_run_at"]

        if extra_fields:
            state.update(extra_fields)

        # Merge into existing state so keys written by other tools (e.g. the
        # evolver manifest's run_count, file_mtimes, last_manifest) are
        # preserved across scheduler dispatches.
        existing = self.load_state(agent)
        existing.update(state)
        self.save_state(agent, existing)
    
    def reconcile_running(self, agent: AgentConfig) -> None:
        """Resolve a 'running' status by verifying required outputs.

        Reads state; if last_status is 'running', checks whether all
        required outputs exist with mtime newer than dispatched_at.
        - All present → last_status = 'success'
        - Timeout exceeded without all fresh outputs → a status that distinguishes
          missing files from files left over from before dispatch
        - Otherwise → no change (still within running window)
        """
        if not agent.required_outputs:
            return

        state = self.load_state(agent)
        if state.get("last_status") != "running":
            return

        dispatched_at = parse_iso_datetime(state.get("dispatched_at"))
        last_loop = to_int(state.get("last_loop"), 0, minimum=0)

        required_paths = [
            Path(p.format(loop=last_loop)) for p in agent.required_outputs
        ]

        now = datetime.now(timezone.utc)

        if dispatched_at is not None:
            all_present = all(
                p.exists()
                and datetime.fromtimestamp(p.stat().st_mtime, tz=timezone.utc) > dispatched_at
                for p in required_paths
            )
            if all_present:
                log_diag(f"{agent.name}: reconcile → success (all required outputs found)")
                state["last_status"] = "success"
                state["last_success_loop"] = last_loop
                state["retry_count"] = 0
                state["reconciled_at"] = utc_now_iso()
                self.save_state(agent, state)
                return

            elapsed = (now - dispatched_at).total_seconds()
            if elapsed > agent.running_timeout_seconds:
                missing = [str(p) for p in required_paths if not p.exists()]
                stale = [
                    str(p)
                    for p in required_paths
                    if p.exists()
                    and datetime.fromtimestamp(p.stat().st_mtime, tz=timezone.utc)
                    <= dispatched_at
                ]
                if missing and stale:
                    failure_status = "failed_required_output"
                elif stale:
                    failure_status = "failed_stale_output"
                else:
                    failure_status = "failed_missing_output"
                log_diag(
                    f"{agent.name}: reconcile → {failure_status} "
                    f"after {elapsed:.0f}s; missing={missing}; stale={stale}"
                )
                state["last_status"] = failure_status
                state["retry_count"] = to_int(state.get("retry_count"), 0, minimum=0) + 1
                state["reconciled_at"] = utc_now_iso()
                state["missing_outputs"] = missing
                state["stale_outputs"] = stale
                self.save_state(agent, state)

    def process_agent(
        self,
        agent: AgentConfig,
        current_loop: int,
        extra_state_fields: dict[str, Any] | None = None,
    ) -> None:
        """Check if agent should run, execute if needed, update state.
        
        This is the main entry point for agent scheduling, consolidating
        the check-run-update pattern into a single call.
        
        Args:
            agent: Agent configuration
            current_loop: Current loop number
            extra_state_fields: Optional fields to include in state (e.g., pressure_ratio)
        """
        self.reconcile_running(agent)
        should_run, loops_since = self.should_run(agent, current_loop)
        
        if should_run:
            log_diag(f"{agent.name}: attempting run loops_since_last={loops_since}")
            success, detail = self.execute_agent(agent, current_loop)
            self.update_state(agent, current_loop, success, detail, extra_state_fields)
            stored_status = self.load_state(agent).get("last_status", "unknown")
            log_diag(f"{agent.name}: run completed status={stored_status} detail={detail}")
        else:
            log_diag(f"{agent.name}: skip, loops_since_last={loops_since} < {agent.interval_loops}")
