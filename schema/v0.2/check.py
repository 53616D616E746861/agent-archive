"""Validate public metadata locally. Requires PyYAML and jsonschema[format]."""
from pathlib import Path
import sys
import yaml
from jsonschema import Draft202012Validator, FormatChecker

schema = yaml.safe_load(Path(__file__).with_name('agent.schema.yaml').read_text())
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema, format_checker=FormatChecker())


def legacy_identity(record):
    """Preview only the minimum fields of an older nested draft."""
    identity = record['identity']
    return {'name': identity['name'], 'site_url': identity['primary_url']}


def errors(record):
    for error in validator.iter_errors(record):
        yield f'{error.json_path}: {error.message}'


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('Usage: python check.py FILE.yaml ...')
    failed = False
    for path in sys.argv[1:]:
        try:
            issues = list(errors(yaml.safe_load(Path(path).read_text())))
        except (OSError, yaml.YAMLError) as exc:
            issues = [str(exc)]
        print(path, *issues or ['OK'], sep='\n  ')
        failed |= bool(issues)
    sys.exit(int(failed))
