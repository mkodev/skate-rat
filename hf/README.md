# Skate Rat, Higgsfield edition

- Engine: [Three.js](https://threejs.org) (JavaScript, WebGL), the same as the original game. Not Unreal Engine.
- Made with Higgsfield: the 3D models, pictures, sounds and music, and the hosting.
- Built from the original game code in `src/` by `python3 hf/build.py`, which writes the playable page to `hf/out`.

The generated art is in `hf/art` and the sounds and music are in `hf/snd`. `hf/tools/conv.py` is the script that shrank the original models into the `.bin` files. The full-size originals are too big to keep here and are stored with the project's files.

The original game is on the branch `3JS-Web`.
