# Voz offline do Windows (OneCore/WinRT). Chamado por voice.mjs; não precisa rodar à mão.
#   powershell -File tools/tts-windows.ps1 -In lines.json -OutDir dir [-Voice "Microsoft Maria"] [-Rate 1.1]
# lines.json: [{ "id": "l01", "say": "texto" }, ...]  →  dir/<id>.wav + dir/words.json (início de cada palavra, em s)
param([string]$In, [string]$OutDir, [string]$Voice = 'Microsoft Maria', [double]$Rate = 1.1)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Await($op, [Type]$type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
[void][Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]

$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$v = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -eq $Voice } | Select-Object -First 1
if (-not $v) { throw "voz não encontrada: $Voice (instaladas: $(([Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | ForEach-Object DisplayName) -join ', '))" }
$synth.Voice = $v
$synth.Options.SpeakingRate = $Rate
$synth.Options.IncludeWordBoundaryMetadata = $true

$lines = [IO.File]::ReadAllText($In, [Text.Encoding]::UTF8) | ConvertFrom-Json
$result = @()
foreach ($l in $lines) {
  $stream = Await ($synth.SynthesizeTextToStreamAsync($l.say)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $words = @()
  foreach ($track in $stream.TimedMetadataTracks) {
    foreach ($c in $track.Cues) { $words += [pscustomobject]@{ text = $c.Text; start = $c.StartTime.TotalSeconds; pos = $c.StartPositionInInput } }
  }
  $reader = New-Object Windows.Storage.Streams.DataReader ($stream.GetInputStreamAt(0))
  [void](Await ($reader.LoadAsync([uint32]$stream.Size)) ([uint32]))
  $bytes = New-Object byte[] ([int]$stream.Size)
  $reader.ReadBytes($bytes)
  [IO.File]::WriteAllBytes((Join-Path $OutDir ($l.id + '.wav')), $bytes)
  $result += [pscustomobject]@{ id = $l.id; words = @($words) }
}
[IO.File]::WriteAllText((Join-Path $OutDir 'words.json'), (ConvertTo-Json -InputObject @($result) -Depth 5), (New-Object Text.UTF8Encoding $false))
