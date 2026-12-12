#!/bin/bash

echo ""
echo "========================================"
echo "   🚀 XANGHAY - STARTING APPLICATION"
echo "========================================"
echo ""

BASE_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$BASE_DIR"

echo "📦 Checking frontend dependencies..."

if [ ! -d "$BASE_DIR/node_modules" ]; then
  echo "Installing dependencies..."
  npm install
else
  echo "Dependencies already installed."
fi

echo ""
echo "🔧 Starting application..."
echo ""

# BACKEND
echo "🚀 Starting backend..."
osascript -e "tell application \"Terminal\" to do script \"cd '$BASE_DIR/backend' && java -jar casamarmorista-0.0.1-SNAPSHOT.jar\""

# FRONTEND
echo "🚀 Starting frontend..."
# npm start = build otimizado + servidor de preview (o modo dev deixava tudo mais lento
# e fazia cada tela chamar o backend duas vezes)
osascript -e "tell application \"Terminal\" to do script \"cd '$BASE_DIR' && npm start\""

# WAIT (backend leva alguns segundos para conectar no banco)
echo "⏳ Waiting for backend..."
for i in $(seq 1 60); do
  curl -s -o /dev/null http://localhost:8081 && break
  sleep 1
done

# WAIT (o build do frontend leva alguns segundos)
echo "⏳ Waiting for frontend..."
for i in $(seq 1 120); do
  curl -s -o /dev/null http://localhost:5173 && break
  sleep 1
done

# BROWSER
echo "🌐 Opening browser..."
open http://localhost:5173

echo ""
echo "✅ Application started!"