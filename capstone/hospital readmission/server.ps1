# Lightweight HTTP Server in PowerShell
# BayesReadmit Clinical Presentation & Simulator Server

param (
    [int]$Port = 8085,
    [string]$Directory = $PSScriptRoot
)

if (-not $Directory) {
    $Directory = Get-Location
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
try {
    $listener.Start()
} catch {
    Write-Host "Port $Port is busy, trying port 8086..."
    $Port = 8086
    $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
    $listener.Start()
}

Write-Host "=========================================================="
Write-Host "  BayesReadmit Local Development Server Running!         "
Write-Host "  URL: http://localhost:$Port/index.html                 "
Write-Host "  Serving from: $Directory                               "
Write-Host "  Press Ctrl+C to terminate                              "
Write-Host "=========================================================="

while ($true) {
    try {
        $client = $listener.AcceptTcpClient()
        $stream = $client.GetStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $line = $reader.ReadLine()

        if ($line) {
            $tokens = $line.Split(' ')
            $method = $tokens[0]
            $url = $tokens[1]

            if ($url -eq '/' -or [string]::IsNullOrWhiteSpace($url)) {
                $url = '/index.html'
            }

            # Strip query strings
            if ($url.Contains('?')) {
                $url = $url.Substring(0, $url.IndexOf('?'))
            }

            $relPath = $url.TrimStart('/')
            $filePath = Join-Path $Directory $relPath

            if (Test-Path $filePath -PathType Leaf) {
                $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
                $contentType = "text/plain"
                switch ($ext) {
                    ".html" { $contentType = "text/html; charset=utf-8" }
                    ".htm"  { $contentType = "text/html; charset=utf-8" }
                    ".css"  { $contentType = "text/css; charset=utf-8" }
                    ".js"   { $contentType = "application/javascript; charset=utf-8" }
                    ".json" { $contentType = "application/json; charset=utf-8" }
                    ".svg"  { $contentType = "image/svg+xml" }
                    ".png"  { $contentType = "image/png" }
                    ".jpg"  { $contentType = "image/jpeg" }
                    ".ico"  { $contentType = "image/x-icon" }
                }

                $contentBytes = [System.IO.File]::ReadAllBytes($filePath)
                $header = "HTTP/1.1 200 OK`r`nContent-Type: $contentType`r`nContent-Length: $($contentBytes.Length)`r`nAccess-Control-Allow-Origin: *`r`nConnection: close`r`n`r`n"
                $headerBytes = [System.Text.Encoding]::UTF8.GetBytes($header)

                $stream.Write($headerBytes, 0, $headerBytes.Length)
                $stream.Write($contentBytes, 0, $contentBytes.Length)
            } else {
                $notFound = "HTTP/1.1 404 Not Found`r`nContent-Length: 13`r`nConnection: close`r`n`r`nFile Not Found"
                $notFoundBytes = [System.Text.Encoding]::UTF8.GetBytes($notFound)
                $stream.Write($notFoundBytes, 0, $notFoundBytes.Length)
            }
        }

        $stream.Flush()
        $client.Close()
    } catch {
        # ignore transient socket issues
    }
}
