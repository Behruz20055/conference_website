@echo off
REM Bulk Certificate Generator - Windows Batch Script
REM Usage: generate_certificates.bat [csv_file_path]

echo.
echo ============================================================
echo    BULK CERTIFICATE GENERATOR
echo ============================================================
echo.

REM Check if CSV file is provided as argument
if "%~1"=="" (
    echo No CSV file provided. Running in interactive mode...
    python bulk_add_certificates.py
) else (
    echo Processing CSV file: %~1
    python bulk_add_certificates.py "%~1"
)

echo.
echo Press any key to exit...
pause >nul
