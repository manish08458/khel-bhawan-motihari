#!/bin/bash
# Start script for Khel Bhawan Gym Server

PORT=3001

# Kill any existing process on the port
echo "Checking for existing server on port $PORT..."
PID=$(lsof -ti:$PORT 2>/dev/null)
if [ ! -z "$PID" ]; then
  echo "Killing existing process (PID: $PID)..."
  kill -9 $PID 2>/dev/null
  sleep 1
fi

# Start the server
echo "Starting server on port $PORT..."
npm start
