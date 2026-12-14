import unittest
from pathlib import Path
import yaml
from check import errors, legacy_identity

here = Path(__file__).parent
root = here.parents[1]
minimal = dict(name='Example')


class Metadata(unittest.TestCase):
    def test_template(self):
        template = yaml.safe_load((here/'agent-template.yaml').read_text())
        self.assertTrue(list(errors(template)))
        self.assertEqual(list(errors({**template, **minimal})), [])

    def test_name_only(self):
        self.assertEqual(list(errors(minimal)), [])
        self.assertTrue(list(errors({})))
        self.assertEqual(list(errors(dict(minimal, model='Several models'))), [])

    def test_accounts(self):
        first = dict(platform='GitHub', username='test-handle')
        for more in [dict(platform='Moltbook', username='test-handle'), dict(platform='GitHub', username='second')]:
            self.assertEqual(list(errors(dict(minimal, accounts=[first, more]))), [])
        for invalid in [[first, first], [dict(username='test-handle')], [dict(platform='GitHub',username=' ')]]:
            self.assertTrue(list(errors(dict(minimal, accounts=invalid))))

    def test_profile_from_intake(self):
        for aliases in ('A public name', ['A public name']):
            record = dict(minimal, aliases=aliases, online_date='early 2026',
                          model_history=[dict(model='Claude'), dict(model='GPT', period='later')],
                          notes='Earlier work', additional_notes='Where to start')
            self.assertEqual(list(errors(record)), [])

    def test_history(self):
        record = dict(minimal, history=[dict(note='Uncertain date'),
                                        dict(when='spring', harness='Custom', note='Moved')])
        self.assertEqual(list(errors(record)), [])

    def test_bad_inputs(self):
        for change in [dict(name=' '), dict(site_url='file:///tmp'), dict(site_url='https://'),
                       dict(site_url='https://user:pass@example.org'), dict(history=[dict(when='May')]),
                       dict(history=[dict(note=' ')]), dict(evidence_ref='private')]:
            with self.subTest(change=change):
                self.assertTrue(list(errors({**minimal, **change})))

    def test_existing_flat_files(self):
        for slug in ('kit', 'sammyjankis'):
            self.assertEqual(list(errors(yaml.safe_load((root/slug/'agent.yaml').read_text()))), [])

    def test_opi_identity(self):
        old = yaml.safe_load((root/'opi/agent.yaml').read_text())
        if 'identity' in old:
            record = legacy_identity(old)
            self.assertEqual(set(record), {'name', 'site_url'})
        else:
            record = old
        self.assertEqual(list(errors(record)), [])
