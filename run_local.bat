@echo off
SETLOCAL EnableDelayedExpansion

echo ===================================================
echo   TTL-SPHINX Governance Console Local Host Utility
echo ===================================================
echo.

:: 1. Check for Node.js
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in your PATH.
    echo Please install Node.js (LTS version recommended) from https://nodejs.org/
    echo and try again.
    echo.
    pause
    exit /b 1
)

:: 2. Check for node_modules
if not exist node_modules (
    echo [INFO] node_modules not found. Installing dependencies...
    call npm install
    if !errorlevel! neq 0 (
        echo [ERROR] npm install failed. Please check your internet connection and try again.
        pause
        exit /b 1
    )
    echo [SUCCESS] Dependencies installed successfully.
    echo.
)

:: 3. Setup Environment Variables
if not exist .env (
    echo [INFO] No .env configuration file found.
    echo To access the S.P.H.I.N.X. AI Governance Engine, api keys are required.
    echo.
    set /p "USER_GEMINI_KEY=Please enter your Gemini API Key (or press Enter to skip): "
    set /p "USER_OPENAI_KEY=Please enter your OpenAI API Key (optional, press Enter to skip): "
    set /p "USER_ANTHROPIC_KEY=Please enter your Anthropic API Key (optional, press Enter to skip): "
    set /p "USER_GROQ_KEY=Please enter your Groq API Key (optional, press Enter to skip): "
    echo.

    echo # S.P.H.I.N.X. AI Governance Engine API Keys > .env
    echo GEMINI_API_KEY=!USER_GEMINI_KEY!>> .env
    echo OPENAI_API_KEY=!USER_OPENAI_KEY!>> .env
    echo ANTHROPIC_API_KEY=!USER_ANTHROPIC_KEY!>> .env
    echo GROQ_API_KEY=!USER_GROQ_KEY!>> .env
    echo [SUCCESS] .env file created.
    echo.
)

:: 4. Start local hosting
echo [INFO] Starting TTL-SPHINX local server...
echo Point your browser to http://localhost:3000
echo Press Ctrl+C in this terminal to stop the server.
echo.
call npm run dev

pause
