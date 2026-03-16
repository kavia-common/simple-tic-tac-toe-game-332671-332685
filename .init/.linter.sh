#!/bin/bash
cd /home/kavia/workspace/code-generation/simple-tic-tac-toe-game-332671-332685/game_frontend
npm run build
EXIT_CODE=$?
if [ $EXIT_CODE -ne 0 ]; then
   exit 1
fi

