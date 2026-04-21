#!/bin/bash
# ================================================
# leftover — Start both frontend and backend
# Usage: bash start.sh
# ================================================

echo "🍱 Starting leftover Marketplace..."
echo ""

# Check if backend .env exists
if [ ! -f "backend/.env" ]; then
  echo "⚠️  backend/.env not found!"
  echo "   Copying from .env.example..."
  cp backend/.env.example backend/.env
  echo "   ✅ Created backend/.env — edit it to set your MongoDB URI"
  echo ""
fi

# Install backend deps if needed
if [ ! -d "backend/node_modules" ]; then
  echo "📦 Installing backend dependencies..."
  (cd backend && npm install)
  echo ""
fi

# Install frontend deps if needed
if [ ! -d "frontend/node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  (cd frontend && npm install)
  echo ""
fi

echo "🚀 Starting backend on port 5000..."
(cd backend && npm run dev) &
BACKEND_PID=$!

sleep 2

echo "🌐 Starting frontend on port 3000..."
(cd frontend && npm start) &
FRONTEND_PID=$!

echo ""
echo "✅ Both servers running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait and cleanup on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" EXIT
wait
