#Requires -Version 5.1
<#
.SYNOPSIS
  Starts the local AetherOps console on 127.0.0.1.

.DESCRIPTION
  Serves the built web console and a same-origin action API.
  Computer names are validated. Only catalogued action IDs run.
#>
[CmdletBinding()]
param(
    [int]$Port = 8788
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
$invoke = Join-Path $PSScriptRoot 'Invoke-AetherOpsAction.ps1'

if (-not (Test-Path $dist)) {
    throw "Build the console first: npm install; npm run build"
}

$listener = [System.Net.HttpListener]::new()
$prefix = "http://127.0.0.1:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Host "AetherOps listening on $prefix"

function Get-ContentType([string]$Path) {
    switch ([IO.Path]::GetExtension($Path).ToLowerInvariant()) {
        '.html' { 'text/html; charset=utf-8' }
        '.js' { 'text/javascript; charset=utf-8' }
        '.css' { 'text/css; charset=utf-8' }
        '.svg' { 'image/svg+xml' }
        '.json' { 'application/json; charset=utf-8' }
        default { 'application/octet-stream' }
    }
}

function Write-Response($Response, [int]$Status, [string]$Type, [byte[]]$Bytes) {
    $Response.StatusCode = $Status
    $Response.ContentType = $Type
    $Response.ContentLength64 = $Bytes.Length
    $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Response.Close()
}

try {
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response
        try {
            if ($req.HttpMethod -eq 'GET' -and $req.Url.AbsolutePath -eq '/api/health') {
                Write-Response $res 200 'application/json; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes('{"ok":true}'))
                continue
            }
            if ($req.HttpMethod -eq 'POST' -and $req.Url.AbsolutePath -eq '/api/run') {
                $reader = [IO.StreamReader]::new($req.InputStream, $req.ContentEncoding)
                $payload = $reader.ReadToEnd() | ConvertFrom-Json
                $result = & $invoke -ActionId ([string]$payload.id) -ComputerName ([string]$payload.computer) -Parameters $payload
                $json = $result | ConvertTo-Json -Depth 6
                Write-Response $res 200 'application/json; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes($json))
                continue
            }

            $rel = $req.Url.AbsolutePath.TrimStart('/')
            if ([string]::IsNullOrWhiteSpace($rel)) { $rel = 'index.html' }
            $full = [IO.Path]::GetFullPath((Join-Path $dist $rel))
            if (-not $full.StartsWith([IO.Path]::GetFullPath($dist))) {
                Write-Response $res 400 'text/plain' ([Text.Encoding]::UTF8.GetBytes('Bad path'))
                continue
            }
            if (-not (Test-Path $full)) {
                $full = Join-Path $dist 'index.html'
            }
            $bytes = [IO.File]::ReadAllBytes($full)
            Write-Response $res 200 (Get-ContentType $full) $bytes
        }
        catch {
            $msg = [Text.Encoding]::UTF8.GetBytes((@{ title = 'Error'; kind = 'text'; text = $_.Exception.Message } | ConvertTo-Json))
            Write-Response $res 500 'application/json; charset=utf-8' $msg
        }
    }
}
finally {
    $listener.Stop()
}
