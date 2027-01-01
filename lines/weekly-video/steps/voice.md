# Record the voice-over

Make a sound file of `script.txt`, word for word, and save it beside it.

The setting `voice` names the tool:

- **`say`** is built into macOS: `say -f script.txt -o voice.wav --file-format=WAVE --data-format=LEI16@44100`. It speaks the system's language unless you name a voice, so for another setting `language` pick one from `say -v '?'`.
- **Any other tool** is the person's own. Use it as they have it set up. If it isn't there, say so and ask; don't sign up for anything.

If the tool is an outside service, name it in the report, with its cost only when it returned one.

Check that the file plays and isn't empty. Its length should be within a fifth of the setting `seconds`; if it isn't, tell the person.
