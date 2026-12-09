
Write-Host "`n=== 1. CURRENT GIT STATUS ==="
git status --short

Write-Host "`n=== 2. RAW UNSTAGED DIFFERENCES ==="
git diff --raw

Write-Host "`n=== 3. FILE MODE OR METADATA DIFFERENCES ==="
git diff --summary

Write-Host "`n=== 4. STAGED DIFFERENCES ==="
git diff --cached --stat

Write-Host "`n=== 5. TRACKED FILE FLAGS ==="
git ls-files -v -- MASTER_PROMPT_v1.1_REMEDIATION.md docs/AI_CONTEXT.md

Write-Host "`n=== 6. GIT CONFIGURATION ==="
git config --show-origin --get-regexp "^(core\.(autocrlf|filemode|safecrlf)|filter\.)"

Write-Host "`n=== 7. EXACT FILE COMPARISON ==="

$files = @(
    "MASTER_PROMPT_v1.1_REMEDIATION.md",
    "docs/AI_CONTEXT.md"
)

foreach ($file in $files) {

    $workingPath = Join-Path (Get-Location) $file

    $workingHash = (Get-FileHash -LiteralPath $workingPath -Algorithm SHA256).Hash

    $headHash = (& git rev-parse "HEAD:$file").Trim()

    $gitBlobHash = (& git hash-object -- $workingPath).Trim()

    Write-Host ""
    Write-Host "File: $file"
    Write-Host "Working SHA256: $workingHash"
    Write-Host "HEAD Git blob:  $headHash"
    Write-Host "Working Git blob: $gitBlobHash"
    Write-Host "Blob matches HEAD: $($headHash -eq $gitBlobHash)"
}
