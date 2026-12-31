"""Writes the invented sample charts the tests use, one per data format this app has ever saved."""
import json, os
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'samples')
PILLARS = ['Garden', 'Music', 'Kitchen', 'Reading', 'Travel', 'Workshop', 'Languages', 'Sleep']
TEXT = [[f'{p} goal {k + 1}' if not (i == 4 or (i == 5 and k > 3)) else '' for k in range(8)] for i, p in enumerate(PILLARS)]
SCORES = [{'2026-12': 'Behind', '2027-01': 'On track'}, {'2026-12': 'Ahead'}, {'2027-02': 'On track'}, {}, {'2026-12': 'On track'}, {}, {}, {}]
def scores(i, k): return dict(SCORES[k]) if TEXT[i][k] else {}
def write(name, data):
    with open(os.path.join(HERE, name), 'w', encoding='utf-8') as f: json.dump(data, f, indent=1, ensure_ascii=False)
# The very first format: scores per pillar, a type and a frequency per action
write('format-2.json', {'version': 2, 'updatedAt': '2026-12-20T10:00:00.000Z', 'theme': 'Balance', 'pillars': [
    {'name': p, 'attentionPoint': f'About {p}', 'now': 4, 'end2027': 7, 'actions': [{'text': TEXT[i][k], 'type': 'Routine' if k == 0 else '', 'when': '3x/week' if k == 0 and TEXT[i][k] else ''} for k in range(8)]} for i, p in enumerate(PILLARS)]})
# One permanent star per pillar, monthly scores
write('format-3.json', {'version': 3, 'updatedAt': '2026-12-28T10:00:00.000Z', 'theme': 'Balance', 'pillars': [
    {'name': p, 'attentionPoint': f'About {p}', 'spotlight': 1 if i < 3 else None, 'actions': [{'text': TEXT[i][k], 'scores': scores(i, k)} for k in range(8)]} for i, p in enumerate(PILLARS)]})
# Titles, one star per month with a plan and a result, change log
write('format-4.json', {'version': 4, 'updatedAt': '2027-01-05T10:00:00.000Z', 'title': 'Sample chart', 'theme': 'Balance', 'pillars': [
    {'name': p, 'attentionPoint': f'About {p}', 'stars': {'2026-12': {'i': 1, 'plan': 'Three evenings', 'done': 'Reached'}, '2027-01': {'i': 1, 'plan': 'Do it more often', 'done': 'Not reached'}, '2027-02': {'i': 2, 'plan': '', 'done': ''}} if i < 3 else {},
     'actions': [{'text': TEXT[i][k], 'scores': scores(i, k)} for k in range(8)]} for i, p in enumerate(PILLARS)],
    'log': [{'t': '2027-01-05T09:00:00.000Z', 'k': 'theme', 'w': 'Theme', 'a': 'Calm', 'b': 'Balance'}]})
