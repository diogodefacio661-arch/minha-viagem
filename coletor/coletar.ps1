#requires -Version 5.1
# Busca os preços públicos do app (cruzeiros, câmbio e promoções) e grava o precos.json.
# Gerado por celular\montar.py a partir do monitor.ps1 do PC. Nada pessoal entra aqui.
param([switch]$Nuvem = $true)

$ErrorActionPreference = 'Continue'
$Interativo = $Instalar -or $Desinstalar -or $AtivarCelular -or $AbrirPainel -or $TestarAlerta -or $Nuvem
$Raiz    = $PSScriptRoot
$Dados   = Join-Path $Raiz 'dados'
$ArqCfg  = Join-Path $Raiz 'config.json'
$Modelo  = Join-Path $Raiz 'painel_modelo.html'
$Painel  = Join-Path $Raiz 'PAINEL.html'
$ArqEst  = Join-Path $Dados 'estado.json'
$ArqPro  = Join-Path $Dados 'promocoes.json'
$ArqCam  = Join-Path $Dados 'cambio.csv'
$ArqCru  = Join-Path $Dados 'cruzeiros.csv'
$ArqSer  = Join-Path $Dados 'series.json'
$ArqAer  = Join-Path $Dados 'aereo_hist.json'
$ArqTot  = Join-Path $Dados 'totais.csv'
$ArqPlan = Join-Path $Dados 'planilha.json'
$ArqLog  = Join-Path $Dados 'log.txt'
$ArqCal  = Join-Path $Dados 'calendario.json'
$ArqIcs  = Join-Path $Raiz 'PRAZOS_VIAGEM.ics'
$DirMod  = Join-Path $Raiz 'painel'
$NomeTarefa = 'Monitor da Viagem'
$AppId  = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe'
$BR     = [Globalization.CultureInfo]::GetCultureInfo('pt-BR')
$INV    = [Globalization.CultureInfo]::InvariantCulture
$UTF8   = New-Object System.Text.UTF8Encoding($false)
$Agora  = Get-Date
$Hoje   = $Agora.ToString('yyyy-MM-dd')
$NomeMoeda  = @{ EUR = 'Euro'; USD = 'Dólar' }
$IconeMoeda = @{ EUR = '💶'; USD = '💵' }
$PlanilhaTexto = $null; $Brasil = $null
if (-not (Test-Path -LiteralPath $Dados)) { New-Item -ItemType Directory -Path $Dados | Out-Null }

# ---------------------------------------------------------------- utilidades
function Write-Log([string]$Msg) {
  try { [IO.File]::AppendAllText($ArqLog, ((Get-Date).ToString('yyyy-MM-dd HH:mm:ss') + '  ' + $Msg + "`r`n"), $UTF8) } catch { }
  if ($Interativo) { Write-Host $Msg }
}
function Read-Texto([string]$Caminho) {
  if (Test-Path -LiteralPath $Caminho) { return [IO.File]::ReadAllText($Caminho, [Text.Encoding]::UTF8) }
  return $null
}
function Save-Texto([string]$Caminho, [string]$Texto) {
  $tmp = $Caminho + '.tmp'
  [IO.File]::WriteAllText($tmp, $Texto, $UTF8)
  Move-Item -LiteralPath $tmp -Destination $Caminho -Force
}
function ConvertTo-Hash($Obj) {
  if ($null -eq $Obj) { return $null }
  if ($Obj -is [System.Management.Automation.PSCustomObject]) {
    $tab = @{}
    foreach ($p in $Obj.PSObject.Properties) { $tab[$p.Name] = ConvertTo-Hash $p.Value }
    return $tab
  }
  if ($Obj -is [System.Array]) { return ,@($Obj | ForEach-Object { ConvertTo-Hash $_ }) }
  return $Obj
}
function Format-Real($V, [int]$Casas = 0) { 'R$ ' + ([double]$V).ToString('N' + $Casas, $BR) }
function Get-Valor([string]$S) { [double]::Parse((($S.Trim() -replace '\.', '') -replace ',', '.'), $INV) }
function Get-Data($S) {
  if ($S -is [datetime]) { return $S }
  if (-not $S) { return $null }
  try { return [datetime]::ParseExact([string]$S, 's', $INV) } catch { return $null }
}
function Get-Normal([string]$S) {
  # minúsculas, sem acento, só letras e números separados por 1 espaço, com espaço nas pontas
  if (-not $S) { return ' ' }
  $n = [regex]::Replace($S.ToLowerInvariant().Normalize([Text.NormalizationForm]::FormD), '\p{Mn}', '')
  return ' ' + ([regex]::Replace($n, '[^a-z0-9]+', ' ').Trim()) + ' '
}
function ConvertFrom-Html([string]$Html) {
  if (-not $Html) { return '' }
  $t = [regex]::Replace($Html, '<script[\s\S]*?</script>|<style[\s\S]*?</style>|<!--[\s\S]*?-->', ' ')
  $t = [Net.WebUtility]::HtmlDecode([regex]::Replace($t, '<[^>]+>', ' '))
  return [regex]::Replace($t, '\s+', ' ').Trim()
}
function Get-PrecoTitulo([string]$T) {
  $m = [regex]::Match($T, 'R\$\s?(\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{2})?')
  if ($m.Success) { return Get-Valor $m.Groups[1].Value }
  return $null
}
function Get-Curto([string]$S, [int]$N) {
  $s = [regex]::Replace([string]$S, '\s+', ' ').Trim()
  if ($s.Length -gt $N) { return $s.Substring(0, $N - 1) + '…' }
  return $s
}
function Get-DataFeed([string]$S) {
  if (-not $S) { return $null }
  $s2 = (($S.Trim() -replace '\s+(GMT|UT|UTC)$', ' +00:00') -replace '\s([+-]\d{2})(\d{2})$', ' $1:$2')
  $d = [DateTimeOffset]::MinValue
  foreach ($x in @($s2, ($s2 -replace '^[A-Za-z]{3},\s*', ''))) {
    if ([DateTimeOffset]::TryParse($x, $INV, [Globalization.DateTimeStyles]::AssumeUniversal, [ref]$d)) { return $d.LocalDateTime }
  }
  return $null
}

# ---------------------------------------------------------------- configuração e estado
try { $cfg = ConvertFrom-Json (Read-Texto $ArqCfg) }
catch {
  $erroCfg = $_.Exception.Message
  Write-Log ('ERRO no config.json: ' + $erroCfg)
  try {
    $null = [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
    $null = [Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime]
    $x = New-Object Windows.Data.Xml.Dom.XmlDocument
    $x.LoadXml('<toast><visual><binding template="ToastGeneric"><text>Monitor da Viagem: config.json com erro</text><text>' + [Security.SecurityElement]::Escape($erroCfg) + '</text></binding></visual></toast>')
    [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($AppId).Show([Windows.UI.Notifications.ToastNotification]::new($x))
  } catch { }
  if ($Interativo) { Read-Host 'Corrija o config.json e tente de novo. ENTER para sair' | Out-Null }
  exit 1
}

$Estado = $null
try { $t = Read-Texto $ArqEst; if ($t) { $Estado = ConvertTo-Hash (ConvertFrom-Json $t) } } catch { Write-Log ('estado.json ilegível, recomeçando: ' + $_.Exception.Message) }
if (-not ($Estado -is [hashtable])) { $Estado = @{} }
foreach ($k in 'vistos', 'cambio', 'cruzeiros', 'fontes', 'backfill', 'total', 'cot', 'lembretes', 'datas') { if (-not ($Estado[$k] -is [hashtable])) { $Estado[$k] = @{} } }
if ($null -eq $Estado.pendentes) { $Estado.pendentes = 0 }

$Promos = New-Object System.Collections.Generic.List[object]
try { $tmp = ConvertFrom-Json (Read-Texto $ArqPro); foreach ($x in @($tmp)) { if ($x) { $Promos.Add($x) } } } catch { }

$Eventos = New-Object System.Collections.Generic.List[object]
$Cot = @{}
$Hist = New-Object System.Collections.Generic.List[object]

# categorias de promoção (palavras já normalizadas)
$Cats = New-Object System.Collections.Generic.List[object]
foreach ($c in @($cfg.promocoes.categorias)) {
  $modo = [string]$c.notificar
  if ($modo -eq 'True') { $modo = 'todos' } elseif ($modo -eq 'False' -or -not $modo) { $modo = 'nao' }
  $Cats.Add([pscustomobject]@{
    Nome = [string]$c.nome; Icone = [string]$c.icone; Notificar = $modo.ToLowerInvariant()
    Palavras = @(@($c.palavras) | ForEach-Object { (Get-Normal ([string]$_)).Trim() } | Where-Object { $_ })
    Destaque = @(@($c.destaque) | ForEach-Object { (Get-Normal ([string]$_)).Trim() } | Where-Object { $_ })
    PrecoAlvo = $(if ($c.preco_alvo) { [double]$c.preco_alvo } else { 0 })
    SoPromo = [bool]$c.so_promo
  })
}
$Ignorar = @(@($cfg.promocoes.ignorar) | ForEach-Object { (Get-Normal ([string]$_)).Trim() } | Where-Object { $_ })
$PalavrasPromo = @(@($cfg.promocoes.palavras_promo) | ForEach-Object { (Get-Normal ([string]$_)).Trim() } | Where-Object { $_ })
function Get-Categoria([string]$Norm) {
  foreach ($x in $Ignorar) { if ($Norm.Contains(' ' + $x + ' ')) { return $null } }
  foreach ($c in $Cats) { foreach ($p in $c.Palavras) { if ($Norm.Contains(' ' + $p + ' ')) { return $c } } }
  return $null
}

# ---------------------------------------------------------------- internet
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor [Net.SecurityProtocolType]::Tls13 }
catch { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 }
Add-Type -AssemblyName System.Net.Http
$Handler = New-Object System.Net.Http.HttpClientHandler
$Handler.AutomaticDecompression = [Net.DecompressionMethods]::GZip -bor [Net.DecompressionMethods]::Deflate
$Http = New-Object System.Net.Http.HttpClient($Handler)
$Http.Timeout = [TimeSpan]::FromSeconds(30)
$null = $Http.DefaultRequestHeaders.TryAddWithoutValidation('User-Agent', 'Mozilla/5.0 (compatible; MonitorViagem/1.0; leitor RSS pessoal)')
$null = $Http.DefaultRequestHeaders.TryAddWithoutValidation('Accept-Language', 'pt-BR,pt;q=0.9')

function Get-Url([string]$Url) {
  try {
    $resp = $Http.GetAsync($Url).GetAwaiter().GetResult()
    $bytes = $resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
    $erro = $null
    if (-not $resp.IsSuccessStatusCode) { $erro = 'HTTP ' + [int]$resp.StatusCode }
    return [pscustomobject]@{ Ok = $resp.IsSuccessStatusCode; Bytes = $bytes; Erro = $erro }
  } catch {
    $ex = $_.Exception; while ($ex.InnerException) { $ex = $ex.InnerException }
    $msg = $ex.Message; if ($ex -is [System.Threading.Tasks.TaskCanceledException]) { $msg = 'tempo esgotado' }
    return [pscustomobject]@{ Ok = $false; Bytes = $null; Erro = $msg }
  }
}
function Get-TextoUrl($Resp) { return $UTF8.GetString($Resp.Bytes) }
function Set-Fonte([string]$Nome, [bool]$Ok, [string]$Msg, [int]$Itens) {
  $a = $Estado.fontes[$Nome]; if (-not ($a -is [hashtable])) { $a = @{} }
  $a.ok = $Ok; $a.msg = $Msg; $a.itens = $Itens; $a.quando = $Agora.ToString('s')
  if ($Ok) { $a.ultimo_ok = $Agora.ToString('s') }
  $Estado.fontes[$Nome] = $a
  if (-not $Ok) { Write-Log ('Fonte com problema: ' + $Nome + ' - ' + $Msg) }
}
function Get-No($No, [string]$Nome) {
  $n = $No.SelectSingleNode("*[local-name()='$Nome']")
  if ($n) { return $n.InnerText.Trim() }
  return ''
}
function Read-Feed([byte[]]$Bytes) {
  $conf = New-Object System.Xml.XmlReaderSettings
  $conf.DtdProcessing = [System.Xml.DtdProcessing]::Ignore
  $conf.XmlResolver = $null
  $doc = New-Object System.Xml.XmlDocument
  $doc.XmlResolver = $null
  $leitor = [System.Xml.XmlReader]::Create((New-Object System.IO.MemoryStream(, $Bytes)), $conf)
  try { $doc.Load($leitor) } finally { $leitor.Close() }
  $lista = New-Object System.Collections.Generic.List[object]
  foreach ($it in $doc.SelectNodes("//*[local-name()='item' or local-name()='entry']")) {
    $link = Get-No $it 'link'
    if (-not $link) { $n = $it.SelectSingleNode("*[local-name()='link']"); if ($n -and $n.Attributes -and $n.Attributes['href']) { $link = $n.Attributes['href'].Value } }
    $data = Get-No $it 'pubDate'
    foreach ($alt in 'updated', 'published', 'date') { if (-not $data) { $data = Get-No $it $alt } }
    $desc = Get-No $it 'description'; if (-not $desc) { $desc = Get-No $it 'summary' }
    $lista.Add([pscustomobject]@{ Titulo = (Get-No $it 'title'); Link = $link; Data = $data; Resumo = $desc; Origem = (Get-No $it 'source') })
  }
  return ,$lista
}

# ---------------------------------------------------------------- avisos (Windows e celular)
function Add-Evento([string]$Titulo, [string]$Texto, [string]$Link, [bool]$Urgente) {
  $Eventos.Add([pscustomobject]@{ Titulo = $Titulo; Texto = $Texto; Link = $Link; Urgente = $Urgente })
}

# ---------------------------------------------------------------- câmbio (agora, a cada hora)
function Read-HistCambio {
  if (-not (Test-Path -LiteralPath $ArqCam)) { return }
  foreach ($l in ([IO.File]::ReadAllLines($ArqCam, [Text.Encoding]::UTF8) | Select-Object -Skip 1)) {
    $p = $l.Split(';'); if ($p.Count -lt 4) { continue }
    try {
      $tv = $null; if ($p[3]) { $tv = [double]::Parse($p[3], $INV) }
      $Hist.Add([pscustomobject]@{ D = [datetime]::ParseExact($p[0], 'yyyy-MM-dd HH:mm', $INV); M = $p[1]; C = [double]::Parse($p[2], $INV); T = $tv })
    } catch { }
  }
}
function Save-HistCambio {
  $sb = New-Object System.Text.StringBuilder
  $null = $sb.AppendLine('data;moeda;comercial;turismo')
  foreach ($x in @($Hist | Sort-Object D)) {
    $tv = ''; if ($null -ne $x.T) { $tv = ([double]$x.T).ToString('0.0000', $INV) }
    $null = $sb.AppendLine($x.D.ToString('yyyy-MM-dd HH:mm', $INV) + ';' + $x.M + ';' + ([double]$x.C).ToString('0.0000', $INV) + ';' + $tv)
  }
  Save-Texto $ArqCam $sb.ToString()
}
function Get-SerieApi([string]$Par, [string]$Campo) {
  $saida = @{}
  $r = Get-Url ('https://economia.awesomeapi.com.br/json/daily/' + $Par + '/90')
  if ($r.Ok) {
    try {
      $arr = ConvertFrom-Json (Get-TextoUrl $r)
      foreach ($x in $arr) {
        $dt = [DateTimeOffset]::FromUnixTimeSeconds([long]$x.timestamp).LocalDateTime
        $k = $dt.ToString('yyyy-MM-dd')
        if (-not $saida.ContainsKey($k)) { $saida[$k] = [pscustomobject]@{ D = $dt; V = [double]::Parse([string]$x.$Campo, $INV) } }
      }
    } catch { Write-Log ('Histórico ' + $Par + ': ' + $_.Exception.Message) }
  }
  Start-Sleep -Milliseconds 700
  return $saida
}
function Get-Faixa([string]$M, [int]$Dias, [switch]$SemHoje) {
  $ini = $Agora.Date.AddDays(-$Dias)
  $v = @($Hist | Where-Object { $_.M -eq $M -and $_.D -ge $ini -and (-not $SemHoje -or $_.D -lt $Agora.Date) } | ForEach-Object { $_.C })
  if ($v.Count -eq 0) { return $null }
  $ms = $v | Measure-Object -Minimum -Maximum
  return [pscustomobject]@{ Min = $ms.Minimum; Max = $ms.Maximum }
}
function Get-Ptax([string]$M) {
  # Banco Central: o boletim mais novo (10h, 11h, 12h e 13h dos dias úteis) contra o fechamento do dia anterior
  $r = Get-Url ('https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)?@moeda=''' + $M +
    '''&@dataInicial=''' + $Agora.AddDays(-9).ToString('MM-dd-yyyy', $INV) + '''&@dataFinalCotacao=''' + $Agora.ToString('MM-dd-yyyy', $INV) + '''&$top=60&$orderby=dataHoraCotacao%20desc&$format=json&$select=cotacaoVenda,dataHoraCotacao,tipoBoletim')
  if (-not $r.Ok) { return $null }
  try {
    $b = @((ConvertFrom-Json (Get-TextoUrl $r)).value); if ($b.Count -eq 0) { return $null }
    $v1 = [double]$b[0].cotacaoVenda; $dia = ([string]$b[0].dataHoraCotacao).Substring(0, 10); $var = 0
    $f = @($b | Where-Object { ([string]$_.dataHoraCotacao).Substring(0, 10) -lt $dia -and $_.tipoBoletim -like 'Fechamento*' }) | Select-Object -First 1
    if ($f) { $var = ($v1 / [double]$f.cotacaoVenda - 1) * 100 }
    if ($v1 -le 0) { return $null }
    return [pscustomobject]@{ C = $v1; T = $null; Var = $var; Quando = ([string]$b[0].dataHoraCotacao).Substring(0, 19); Fonte = 'Banco Central (PTAX)' }
  } catch { return $null }
}
function Update-Cambio {
  Read-HistCambio
  $dias = @($Hist | ForEach-Object { $_.D.ToString('yyyy-MM-dd') } | Sort-Object -Unique).Count
  if ($dias -lt 20) {
    Write-Log 'Baixando o histórico de 90 dias do câmbio...'
    foreach ($m in 'EUR', 'USD') {
      $com = Get-SerieApi ($m + '-BRL') 'bid'
      $tur = Get-SerieApi ($m + '-BRLT') 'ask'
      $ja = @{}; foreach ($x in $Hist) { if ($x.M -eq $m) { $ja[$x.D.ToString('yyyy-MM-dd')] = 1 } }
      foreach ($k in $com.Keys) {
        if ($k -eq $Hoje -or $ja.ContainsKey($k)) { continue }
        $tv = $null; if ($tur.ContainsKey($k)) { $tv = $tur[$k].V }
        $Hist.Add([pscustomobject]@{ D = $com[$k].D; M = $m; C = $com[$k].V; T = $tv })
      }
    }
  }
  $erroApi = ''; $r = Get-Url 'https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,USD-BRLT,EUR-BRLT'
  if ($r.Ok) {
    try {
      $j = ConvertFrom-Json (Get-TextoUrl $r)
      foreach ($m in 'EUR', 'USD') {
        $c = $j.($m + 'BRL'); $t = $j.($m + 'BRLT')
        if (-not $c) { continue }
        $tv = $null; if ($t) { $tv = [double]::Parse([string]$t.ask, $INV) }
        $Cot[$m] = [pscustomobject]@{ C = [double]::Parse([string]$c.bid, $INV); T = $tv; Var = [double]::Parse([string]$c.pctChange, $INV); Quando = [string]$c.create_date; Fonte = 'AwesomeAPI' }
      }
      Set-Fonte 'Câmbio agora (AwesomeAPI)' $true '' $Cot.Count
    } catch { $erroApi = $_.Exception.Message }
  } else { $erroApi = $r.Erro }
  foreach ($par in @(@('USD', '1'), @('EUR', '21619'))) {
    # reserva: Banco Central, com o boletim do dia ou, sem ele, o último fechamento
    if ($Cot.ContainsKey($par[0])) { continue }
    $px = Get-Ptax $par[0]; if ($px) { $Cot[$par[0]] = $px; continue }
    $rb = Get-Url ('https://api.bcb.gov.br/dados/serie/bcdata.sgs.' + $par[1] + '/dados/ultimos/2?formato=json')
    if (-not $rb.Ok) { continue }
    try {
      $a = ConvertFrom-Json (Get-TextoUrl $rb)
      $v1 = [double]::Parse([string]$a[-1].valor, $INV); $v0 = [double]::Parse([string]$a[0].valor, $INV)
      $Cot[$par[0]] = [pscustomobject]@{ C = $v1; T = $null; Var = (($v1 / $v0) - 1) * 100; Quando = [string]$a[-1].data; Fonte = 'Banco Central (PTAX)' }
    } catch { }
  }
  if ($erroApi) {
    if ($Cot.Count -ge 2) { Set-Fonte 'Câmbio agora (AwesomeAPI)' $true ('AwesomeAPI sem resposta (' + $erroApi + '); usei o Banco Central') $Cot.Count }
    else { Set-Fonte 'Câmbio agora (AwesomeAPI)' $false $erroApi 0 }
  }
  foreach ($m in @($Cot.Keys)) {
    $q = $Cot[$m]
    $Hist.Add([pscustomobject]@{ D = $Agora; M = $m; C = $q.C; T = $q.T })
    if ($null -eq $q.T) {
      # sem o turismo de agora: repete a diferença da última leitura que tinha os dois (sem isso, "euro em espécie" sairia barato demais)
      $u = $Hist | Where-Object { $_.M -eq $m -and $null -ne $_.T } | Sort-Object D | Select-Object -Last 1
      if ($u) { $q.T = [Math]::Round($q.C * $u.T / $u.C, 4); $q | Add-Member -NotePropertyName TurEst -NotePropertyValue $true -Force }
    }
    $st = $Estado.cambio[$m]; if (-not ($st -is [hashtable])) { $st = @{}; $Estado.cambio[$m] = $st }
    $v = $q.C
    $tur = ''; if ($null -ne $q.T) { $tur = ' · turismo ' + (Format-Real $q.T 2) }
    $meta = 0; if ($cfg.cambio.metas_comercial.$m) { $meta = [double]$cfg.cambio.metas_comercial.$m }
    if ($meta -gt 0) {
      $abaixo = $v -lt $meta
      if ($abaixo -and -not $st.abaixo_meta) {
        Add-Evento ($IconeMoeda[$m] + ' ' + $NomeMoeda[$m] + ' abaixo do câmbio do orçamento') ($NomeMoeda[$m] + ' comercial ' + (Format-Real $v 2) + ' (orçamento: ' + (Format-Real $meta 2) + ')' + $tur) ([Uri]$Painel).AbsoluteUri $false
      }
      $st.abaixo_meta = $abaixo
    }
    $dMin = [int]$cfg.cambio.minima_dias; if ($dMin -lt 7) { $dMin = 30 }
    $f90 = Get-Faixa $m 90 -SemHoje; $fN = Get-Faixa $m $dMin -SemHoje
    $janela = 0
    if ($f90 -and $v -lt $f90.Min -and (Get-Faixa $m 60 -SemHoje)) { $janela = 90 } elseif ($fN -and $v -lt $fN.Min) { $janela = $dMin }
    if ($janela -gt 0) {
      $ultQ = Get-Data $st.alerta_quando; $ultV = 0; if ($st.alerta_valor) { $ultV = [double]$st.alerta_valor }
      if (-not $ultQ -or ($Agora - $ultQ).TotalHours -ge 20 -or ($ultV -gt 0 -and $v -lt $ultV * 0.997)) {
        Add-Evento ($IconeMoeda[$m] + ' ' + $NomeMoeda[$m] + ' no menor valor em ' + $janela + ' dias') ((Format-Real $v 2) + ' (comercial)' + $tur) ([Uri]$Painel).AbsoluteUri ($janela -ge 90)
        $st.alerta_quando = $Agora.ToString('s'); $st.alerta_valor = $v
      }
    }
    $st.ultimo = $v
    $Estado.cot[$m] = @{ C = $q.C; T = $q.T; TurEst = [bool]$q.TurEst; Var = $q.Var; Quando = $q.Quando; Fonte = $q.Fonte }
  }
  if ($Cot.Count -eq 0) { Write-Log 'Câmbio: nenhuma fonte respondeu.' }
  Save-HistCambio
}

# ---------------------------------------------------------------- câmbio no ano (Banco Central + turismo), 1x por dia
function Update-Series {
  $ant = $null; try { $t = Read-Texto $ArqSer; if ($t) { $ant = ConvertFrom-Json $t } } catch { }
  if ($ant -and [string]$ant.dia -eq $Hoje -and -not $LerTudo) { return $ant }
  $novo = [ordered]@{ dia = ''; EUR = $null; USD = $null; EUR_tur = $null; USD_tur = $null }
  $ini = $Agora.AddDays(-730).ToString('dd/MM/yyyy', $INV); $fim = $Agora.ToString('dd/MM/yyyy', $INV)
  foreach ($par in @(@('USD', '1'), @('EUR', '21619'))) {
    $nomeF = 'Câmbio no ano: ' + $par[0] + ' (Banco Central)'
    $r = Get-Url ('https://api.bcb.gov.br/dados/serie/bcdata.sgs.' + $par[1] + '/dados?formato=json&dataInicial=' + $ini + '&dataFinal=' + $fim)
    if ($r.Ok) {
      try {
        $l = New-Object System.Collections.Generic.List[object]
        foreach ($x in (ConvertFrom-Json (Get-TextoUrl $r))) { $p = ([string]$x.data).Split('/'); $l.Add(@(($p[2] + '-' + $p[1] + '-' + $p[0]), [double]::Parse([string]$x.valor, $INV))) }
        $novo[$par[0]] = $l; Set-Fonte $nomeF $true '' $l.Count
      } catch { Set-Fonte $nomeF $false $_.Exception.Message 0 }
    } else { Set-Fonte $nomeF $false $r.Erro 0 }
    Start-Sleep -Milliseconds 500
  }
  # turismo (360 dias) e, se o Banco Central falhou, o comercial também pela AwesomeAPI
  $pedidos = @(@('EUR_tur', 'EUR-BRLT', 'ask'), @('USD_tur', 'USD-BRLT', 'ask'))
  foreach ($m in 'EUR', 'USD') { if (-not $novo[$m]) { $pedidos += , @($m, ($m + '-BRL'), 'bid') } }
  foreach ($pd in $pedidos) {
    $r = Get-Url ('https://economia.awesomeapi.com.br/json/daily/' + $pd[1] + '/360')
    if (-not $r.Ok) { continue }
    try {
      $g = @{}
      foreach ($x in (ConvertFrom-Json (Get-TextoUrl $r))) {
        $k = [DateTimeOffset]::FromUnixTimeSeconds([long]$x.timestamp).LocalDateTime.ToString('yyyy-MM-dd')
        if (-not $g.ContainsKey($k)) { $g[$k] = [double]::Parse([string]$x.($pd[2]), $INV) }
      }
      $l = New-Object System.Collections.Generic.List[object]
      foreach ($k in ($g.Keys | Sort-Object)) { $l.Add(@($k, $g[$k])) }
      $novo[$pd[0]] = $l
      if ($pd[2] -eq 'bid') { Set-Fonte ('Câmbio no ano: ' + $pd[0] + ' (Banco Central)') $true 'Banco Central fora do ar; usei a AwesomeAPI' $l.Count }
    } catch { }
    Start-Sleep -Milliseconds 700
  }
  if ($novo.EUR -and $novo.USD) { $novo.dia = $Hoje }
  if ($ant) { foreach ($k in 'EUR', 'USD', 'EUR_tur', 'USD_tur') { if (-not $novo[$k] -and $ant.$k) { $novo[$k] = $ant.$k } } }
  Save-Texto $ArqSer (ConvertTo-Json -InputObject $novo -Depth 5 -Compress)
  return (ConvertFrom-Json (Read-Texto $ArqSer))
}

# ---------------------------------------------------------------- calendário de preços (todas as saídas de cada navio)
$MesNum  = @{ Jan = 1; Fev = 2; Mar = 3; Abr = 4; Mai = 5; Jun = 6; Jul = 7; Ago = 8; Set = 9; Out = 10; Nov = 11; Dez = 12 }
$RxPreco = New-Object regex 'preco-badge">\s*R\$\s?([\d\.]+)'
$RxData  = New-Object regex '(\d{2})\s+(Jan|Fev|Mar|Abr|Mai|Jun|Jul|Ago|Set|Out|Nov|Dez)\s+(\d{4})'
$RxNoite = New-Object regex '(\d+)\s+noites'
$RxAlt   = New-Object regex 'alt="([^"]+)"'
function Read-PaginaNavio([string]$Html, [string]$Porto) {
  # a página do navio tem um cartão por saída: preço, porto, data e noites
  $l = New-Object System.Collections.Generic.List[object]
  $marca = 'sn-cruzeiro-card">'; $ini = 0
  while (($i = $Html.IndexOf($marca, $ini, [StringComparison]::Ordinal)) -ge 0) {
    $j = $Html.IndexOf($marca, $i + 20, [StringComparison]::Ordinal); if ($j -lt 0) { $j = [Math]::Min($Html.Length, $i + 4000) }
    $c = $Html.Substring($i, [Math]::Min($j - $i, 4000)); $ini = $i + 20
    $a = $RxAlt.Match($c)
    if (-not $a.Success -or $a.Groups[1].Value.IndexOf($Porto, [StringComparison]::OrdinalIgnoreCase) -lt 0) { continue }
    $p = $RxPreco.Match($c); $d = $RxData.Match($c); $n = $RxNoite.Match($c)
    if ($p.Success -and $d.Success -and $n.Success) {
      $iso = $d.Groups[3].Value + '-' + ([int]$MesNum[$d.Groups[2].Value]).ToString('00') + '-' + $d.Groups[1].Value
      $l.Add([pscustomobject]@{ d = $iso; n = [int]$n.Groups[1].Value; p = [int]($p.Groups[1].Value -replace '\.', '') })
    }
  }
  return ,$l
}
function Read-Calendario {
  $cal = $null; try { $t = Read-Texto $ArqCal; if ($t) { $cal = ConvertTo-Hash (ConvertFrom-Json $t) } } catch { }
  if (-not ($cal -is [hashtable])) { $cal = @{} }
  return $cal
}
function Update-Calendario {
  $cal = Read-Calendario; $mudou = $false
  foreach ($nv in @($cfg.calendario.navios)) {
    $slug = [string]$nv.slug; $horas = 20; if ($nv.horas) { $horas = [double]$nv.horas }
    $c = $cal[$slug]; if (-not ($c -is [hashtable])) { $c = @{}; $cal[$slug] = $c }
    if (-not ($c.saidas -is [hashtable])) { $c.saidas = @{} }
    $ult = Get-Data $c.quando
    if ($ult -and ($Agora - $ult).TotalHours -lt $horas -and -not $LerTudo) { continue }
    $pag = [string]$nv.pslug; if (-not $pag) { $pag = $slug }; $porto = [string]$nv.porto; if (-not $porto) { $porto = [string]$cfg.calendario.porto }
    $nomeF = 'Calendário de preços: ' + $nv.nome + $(if ($nv.porto) { ' (' + $nv.porto + ')' } else { '' })
    $r = Get-Url ('https://clubedoscruzeiros.com.br/navio/' + $pag + '/')
    if (-not $r.Ok) { Set-Fonte $nomeF $false $r.Erro 0; continue }
    $lst = Read-PaginaNavio (Get-TextoUrl $r) $porto
    if ($lst.Count -eq 0) { Set-Fonte $nomeF $false 'a página abriu, mas não achei as saídas (o site pode ter mudado)' 0; continue }
    $vistos = @{}
    foreach ($s in $lst) {
      if ($s.d -lt $Hoje) { continue }
      $k = $s.d + '|' + $s.n; $vistos[$k] = 1; $a = $c.saidas[$k]
      if (-not ($a -is [hashtable])) { $c.saidas[$k] = @{ p = $s.p; h = ($Hoje + ':' + $s.p) } }
      elseif ([double]$a.p -ne $s.p) {
        $a.ant = $a.p; $a.dt = $Hoje; $a.p = $s.p
        $partes = @(([string]$a.h).Split(';') | Where-Object { $_ }) + ($Hoje + ':' + $s.p); $a.h = (@($partes | Select-Object -Last 40) -join ';')
      }
    }
    foreach ($k in @($c.saidas.Keys)) {
      if ($k.Substring(0, 10) -lt $Hoje) { $c.saidas.Remove($k) }
      elseif ($vistos.ContainsKey($k)) { $c.saidas[$k].Remove('sumiu') }
      elseif (-not $c.saidas[$k].sumiu) { $c.saidas[$k].sumiu = $Hoje }
    }
    $c.quando = $Agora.ToString('s'); $mudou = $true
    Set-Fonte $nomeF $true '' $lst.Count
    Start-Sleep -Milliseconds 1200
  }
  if ($mudou) { Save-Texto $ArqCal (ConvertTo-Json -InputObject $cal -Depth 6 -Compress) }
  # aviso: outra data do mesmo navio, perto da escolhida, ficou mais barata
  foreach ($o in @((@($cfg.opcoes) + @($cfg.brasil.opcoes)) | Where-Object { $_ })) {
    $nv = @($cfg.calendario.navios) | Where-Object { @($_.opcoes) -contains $o.id } | Select-Object -First 1
    if (-not $nv -or -not $o.janela -or -not ($cal[[string]$nv.slug] -is [hashtable])) { continue }
    $sd = $cal[[string]$nv.slug].saidas; $minha = $sd[([string]$o.embarque + '|7')]
    if (-not ($minha -is [hashtable])) { continue }
    $melhor = $null; $melhorK = ''
    foreach ($k in ($sd.Keys | Sort-Object)) { $dt = $k.Substring(0, 10); if ($k -like '*|7' -and $dt -ge [string]$o.janela[0] -and $dt -le [string]$o.janela[1] -and -not $sd[$k].sumiu -and ($null -eq $melhor -or [double]$sd[$k].p -lt $melhor)) { $melhor = [double]$sd[$k].p; $melhorK = $dt } }
    $eco = [double]$minha.p - $melhor
    $ja = [string]$Estado.datas[$o.id]
    if ($eco -ge 100 -and $ja -ne ($melhorK + ':' + $melhor)) {
      $dd = [datetime]::ParseExact($melhorK, 'yyyy-MM-dd', $INV).ToString('dd/MM/yyyy')
      Add-Evento ('📅 ' + $nv.nome + ' em ' + $dd + ' sai ' + (Format-Real $eco) + ' mais barato por pessoa') ('De ' + (Format-Real $minha.p) + ' na sua data para ' + (Format-Real $melhor) + '. Veja o calendário de preços no painel.') ([Uri]$Painel).AbsoluteUri $false
      $Estado.datas[$o.id] = $melhorK + ':' + $melhor
    }
  }
  return $cal
}

# ---------------------------------------------------------------- promoções (RSS e Google Notícias)
function Update-Promocoes {
  $fontes = New-Object System.Collections.Generic.List[object]
  foreach ($f in @($cfg.promocoes.fontes_rss)) { $fontes.Add([pscustomobject]@{ Nome = [string]$f.nome; Url = [string]$f.url; Google = $false }) }
  # Google Notícias limita muitas buscas seguidas (HTTP 429): busca só a cada N horas
  $horasG = 3; if ($cfg.promocoes.google_noticias_a_cada_horas) { $horasG = [double]$cfg.promocoes.google_noticias_a_cada_horas }
  $ultG = Get-Data $Estado.google_ultimo
  $fazGoogle = $LerTudo -or (-not $ultG) -or (($Agora - $ultG).TotalHours -ge ($horasG - 0.1))
  if ($fazGoogle) {
    foreach ($q in @($cfg.promocoes.buscas_google_noticias)) {
      $fontes.Add([pscustomobject]@{ Nome = ('Google Notícias: ' + $q); Url = ('https://news.google.com/rss/search?q=' + [Uri]::EscapeDataString([string]$q) + '&hl=pt-BR&gl=BR&ceid=BR:pt-419'); Google = $true })
    }
    $Estado.google_ultimo = $Agora.ToString('s')
  }
  $diasMax = [int]$cfg.promocoes.dias_no_painel; if ($diasMax -lt 1) { $diasMax = 20 }
  $limite = $Agora.AddDays(-$diasMax)
  $googleBloqueou = $false
  foreach ($f in $fontes) {
    if ($f.Google) { if ($googleBloqueou) { continue }; Start-Sleep -Seconds 3 }
    $r = Get-Url $f.Url
    if (-not $r.Ok) {
      Set-Fonte $f.Nome $false $r.Erro 0
      if ($f.Google -and $r.Erro -eq 'HTTP 429') { $googleBloqueou = $true; Write-Log 'Google Notícias pediu para esperar (HTTP 429): o resto das buscas fica para a próxima vez.' }
      continue
    }
    try { $itens = Read-Feed $r.Bytes } catch { Set-Fonte $f.Nome $false 'a resposta não é RSS (o site bloqueou ou mudou)' 0; continue }
    foreach ($it in $itens) {
      $titulo = [regex]::Replace([Net.WebUtility]::HtmlDecode([string]$it.Titulo), '\s+', ' ').Trim()
      if ($it.Origem -and $titulo.EndsWith(' - ' + $it.Origem)) { $titulo = $titulo.Substring(0, $titulo.Length - $it.Origem.Length - 3).Trim() }
      if (-not $titulo) { continue }
      $norm = Get-Normal $titulo
      $chave = $norm.Trim(); if ($chave.Length -gt 90) { $chave = $chave.Substring(0, 90) }
      if ($Estado.vistos.ContainsKey($chave)) { continue }
      $data = Get-DataFeed $it.Data
      if ($data -and $data -lt $limite) { continue }
      $cat = Get-Categoria $norm
      if (-not $cat) { continue }
      $Estado.vistos[$chave] = $Hoje
      $resumo = ''
      if (-not $f.Google) { $resumo = ConvertFrom-Html ([string]$it.Resumo); if ($resumo.Length -gt 240) { $resumo = $resumo.Substring(0, 237) + '...' } }
      $preco = Get-PrecoTitulo $titulo
      $ehPromo = ($null -ne $preco)
      if (-not $ehPromo) { foreach ($w in $PalavrasPromo) { if ($norm.Contains(' ' + $w + ' ')) { $ehPromo = $true; break } } }
      $foco = $false
      if ($ehPromo -or -not $cat.SoPromo) { foreach ($d in $cat.Destaque) { if ($norm.Contains(' ' + $d + ' ')) { $foco = $true; break } } }
      $alvo = [bool]($cat.PrecoAlvo -gt 0 -and $preco -and $preco -le $cat.PrecoAlvo)
      $link = [string]$it.Link; if ($link -notmatch '^https?://') { $link = '' }
      $fonteNome = $f.Nome
      if ($it.Origem) { $fonteNome = [string]$it.Origem } elseif ($f.Nome -like 'Melhores Destinos*') { $fonteNome = 'Melhores Destinos' }
      $Promos.Add([pscustomobject]@{
        titulo = $titulo; link = $link; fonte = $fonteNome
        publicado = $(if ($data) { $data.ToString('s') } else { '' }); visto = $Agora.ToString('s')
        categoria = $cat.Nome; icone = $cat.Icone; preco = $preco; foco = $foco; alvo = $alvo
        ano2028 = (Get-Normal ($titulo + ' ' + $resumo)).Contains(' 2028 '); resumo = $resumo
      })
      $avisa = ($cat.Notificar -eq 'todos') -or ($cat.Notificar -eq 'destaque' -and ($foco -or $alvo))
      if ($cat.SoPromo -and -not $ehPromo) { $avisa = $false }
      if ($avisa) {
        $tit = $cat.Icone + ' ' + $cat.Nome; if ($preco) { $tit += ' - ' + (Format-Real $preco) }
        if ($alvo) { $tit = '🔥 ' + $tit + ' (abaixo de ' + (Format-Real $cat.PrecoAlvo) + ')' }
        Add-Evento $tit ($titulo + ' · ' + $fonteNome) $link $alvo
      }
    }
    Set-Fonte $f.Nome $true '' $itens.Count
  }
}
function Get-AcaoPromo($P) {
  # o que o botão "Simular" faz no painel
  $t = [string]$P.titulo; $n = Get-Normal $t
  $pct = $null; $m = [regex]::Match($t, '(?<![\d,\.])(\d{1,2})\s?%'); if ($m.Success) { $pct = [int]$m.Groups[1].Value }
  switch ([string]$P.categoria) {
    'Passagens Europa' { if ($P.preco -and (Test-PassagemComum $t)) { return [ordered]@{ tipo = 'aereo'; valor = [double]$P.preco } } }
    'Cruzeiros' { if ($pct -and $P.foco) { return [ordered]@{ tipo = 'desconto'; alvo = 'cruzeiro'; pct = $pct } } }
    'Hospedagem e seguro' { if ($pct -and $P.foco) { $alvoL = 'hotel'; if ($n -match ' seguro ') { $alvoL = 'seguro' }; return [ordered]@{ tipo = 'desconto'; alvo = $alvoL; pct = $pct } } }
    'Câmbio e IOF' { if ($n -match ' (taxa zero|spread zero|sem spread|zero de spread|isencao de taxa) ') { return [ordered]@{ tipo = 'spread0' } } }
  }
  return $null
}

# ---------------------------------------------------------------- histórico de promoções de passagem (1 ano)
function Test-PassagemComum([string]$Titulo) {
  # ida e volta em classe econômica, sem combo de destinos, sem milhas, sem hotel
  $n = Get-Normal $Titulo
  if ($n -match ' (milhas|pontos|avios|hotel|hoteis|hospedagem|pacote|pacotes|cruzeiro|cruzeiros|so ida|so de ida|somente ida|apenas ida|trecho|trem|carro|aluguel|seguro|combine|executiva|business|primeira classe|premium economy) ') { return $false }
  if ($Titulo -match '2\s*[x×]\s*1|\s\+\s') { return $false }
  return $true
}
function Get-PrecoAereo([string]$Titulo) {
  $n = Get-Normal $Titulo
  if ($n -notmatch ' (barcelona|madri|madrid|espanha) ') { return $null }
  if (-not (Test-PassagemComum $Titulo)) { return $null }
  if ($n -notmatch ' (ida e volta|passagens|passagem|voos|voo|aereas|aerea) ') { return $null }
  return (Get-PrecoTitulo $Titulo)
}
function Add-AereoHist($Lista, $Chaves, [string]$Titulo, [string]$Link, [string]$Data, [string]$Fonte) {
  $tit = [regex]::Replace([Net.WebUtility]::HtmlDecode($Titulo), '\s+', ' ').Trim()
  $preco = Get-PrecoAereo $tit; if (-not $preco -or $preco -lt 500) { return }
  $k = (Get-Normal $tit).Trim(); if ($k.Length -gt 90) { $k = $k.Substring(0, 90) }
  if ($Chaves.ContainsKey($k)) { return }
  if (-not $Data) { $Data = $Agora.ToString('s') }
  $Chaves[$k] = 1
  $Lista.Add([pscustomobject]@{ k = $k; d = $Data; preco = $preco; titulo = $tit; link = $(if ($Link -match '^https?://') { $Link } else { '' }); fonte = $Fonte })
}
function Update-AereoHist {
  $lista = New-Object System.Collections.Generic.List[object]
  try { $t = Read-Texto $ArqAer; if ($t) { $tmp = ConvertFrom-Json $t; foreach ($x in @($tmp)) { if ($x -and (Get-PrecoAereo ([string]$x.titulo))) { $lista.Add($x) } } } } catch { }
  $chaves = @{}; foreach ($x in $lista) { $chaves[[string]$x.k] = 1 }
  foreach ($p in $Promos) { Add-AereoHist $lista $chaves ([string]$p.titulo) ([string]$p.link) ([string]$p.publicado) ([string]$p.fonte) }
  # carga do último ano, aos poucos (algumas páginas por verificação), da busca do Melhores Destinos
  $orc = 12
  foreach ($termo in @($cfg.aereo.historico_buscas)) {
    if ($orc -le 0) { break }
    $st = $Estado.backfill[$termo]; if (-not ($st -is [hashtable])) { $st = @{ pagina = 1; fim = $false }; $Estado.backfill[$termo] = $st }
    while (-not $st.fim -and $orc -gt 0) {
      $r = Get-Url ('https://www.melhoresdestinos.com.br/?s=' + [Uri]::EscapeDataString([string]$termo) + '&feed=rss2&paged=' + $st.pagina)
      $orc--
      if (-not $r.Ok) { if ($r.Erro -like 'HTTP 404*') { $st.fim = $true }; break }
      try { $itens = Read-Feed $r.Bytes } catch { break }
      if ($itens.Count -eq 0) { $st.fim = $true; break }
      $velho = $false
      foreach ($it in $itens) {
        $d = Get-DataFeed $it.Data
        if ($d -and $d -lt $Agora.AddDays(-380)) { $velho = $true; continue }
        Add-AereoHist $lista $chaves ([string]$it.Titulo) ([string]$it.Link) $(if ($d) { $d.ToString('s') } else { '' }) 'Melhores Destinos'
      }
      $st.pagina = [int]$st.pagina + 1
      if ($velho -or $st.pagina -gt 45) { $st.fim = $true }
      Start-Sleep -Milliseconds 900
    }
  }
  $lim = $Agora.AddDays(-400)
  $ok = @($lista | Where-Object { $d = Get-Data $_.d; $d -and $d -ge $lim })
  Save-Texto $ArqAer (ConvertTo-Json -InputObject $ok -Depth 3 -Compress)
  Set-Fonte 'Histórico de promoções de passagem (Melhores Destinos)' $true '' $ok.Count
  return ,$ok
}

# ---------------------------------------------------------------- painel (dados + painel_modelo.html)
function Get-DadosPublicos($Series, $AerHist, $Cal) {
  # só o que é público: câmbio, promoções de passagem, promoções, situação das fontes e calendário de preços
  $d = [ordered]@{}
  $d.cambio = [ordered]@{}
  foreach ($m in 'EUR', 'USD') {
    $q = $Cot[$m]
    $x = [ordered]@{ comercial = $null; turismo = $null; var = 0; quando = ''; fonte = ''; meta = $null; serie = @(); serieTur = @() }
    if ($q) { $x.comercial = $q.C; $x.turismo = $q.T; if ($q.TurEst) { $x.turismoEst = $true }; $x.var = $q.Var; $x.quando = $q.Quando; $x.fonte = $q.Fonte }
    if ($cfg.cambio.metas_comercial.$m) { $x.meta = [double]$cfg.cambio.metas_comercial.$m }
    if ($Series) { if ($Series.$m) { $x.serie = $Series.$m }; if ($Series.($m + '_tur')) { $x.serieTur = $Series.($m + '_tur') } }
    $d.cambio[$m] = $x
  }
  $d.aereo = [ordered]@{ hist = @($AerHist | ForEach-Object { [ordered]@{ d = [string]$_.d; preco = [double]$_.preco; titulo = [string]$_.titulo; link = [string]$_.link; fonte = [string]$_.fonte } }); faixa = [string]$cfg.aereo.faixa_mercado }
  # promoções dos últimos dias (no máximo 40 por categoria)
  $diasMax = [int]$cfg.promocoes.dias_no_painel; if ($diasMax -lt 1) { $diasMax = 20 }
  $lim = $Agora.AddDays(-$diasMax)
  $vis = @($Promos | Where-Object { $x = Get-Data $_.visto; $x -and $x -ge $lim } | Sort-Object -Descending -Property @{ Expression = { $x = Get-Data $_.publicado; if (-not $x) { $x = Get-Data $_.visto }; $x } })
  $porCat = @{}; $lp = New-Object System.Collections.Generic.List[object]
  foreach ($p in $vis) {
    $k = [string]$p.categoria; if (-not $porCat.ContainsKey($k)) { $porCat[$k] = 0 }
    if ($porCat[$k] -ge 40) { continue }; $porCat[$k]++
    $dv = Get-Data $p.visto; $dp = Get-Data $p.publicado; if (-not $dp) { $dp = $dv }
    $lp.Add([ordered]@{ titulo = [string]$p.titulo; link = [string]$p.link; fonte = [string]$p.fonte; categoria = $k; icone = [string]$p.icone
      preco = $(if ($p.preco) { [double]$p.preco } else { $null }); foco = [bool]$p.foco; alvo = [bool]$p.alvo; resumo = [string]$p.resumo
      quando = $dp.ToString('s'); nova = [bool]($dv -gt $Agora.AddHours(-24) -and $dp -gt $Agora.AddDays(-3)); acao = (Get-AcaoPromo $p) })
  }
  $d.promos = $lp
  $d.fontes = @($Estado.fontes.Keys | Sort-Object | ForEach-Object { $a = $Estado.fontes[$_]; [ordered]@{ nome = [string]$_; ok = [bool]$a.ok; msg = [string]$a.msg; itens = [int]$a.itens; ultimo_ok = [string]$a.ultimo_ok } })
  # calendário de preços (saídas que ainda estão à venda)
  $d.calendario = @(foreach ($nv in @($cfg.calendario.navios)) {
    $c = $null; if ($Cal -is [hashtable]) { $c = $Cal[[string]$nv.slug] }
    if (-not ($c -is [hashtable]) -or -not ($c.saidas -is [hashtable])) { continue }
    $ss = @(foreach ($k in ($c.saidas.Keys | Sort-Object)) {
      $a = $c.saidas[$k]; if ($a.sumiu) { continue }
      [ordered]@{ d = $k.Substring(0, 10); n = [int]$k.Substring(11); p = [double]$a.p; ant = $(if ($a.ant) { [double]$a.ant } else { $null }); dt = [string]$a.dt }
    })
    $x = [ordered]@{ slug = [string]$nv.slug; nome = [string]$nv.nome; cia = [string]$nv.cia; ano = [string]$nv.ano; opcoes = @(@($nv.opcoes) | Where-Object { $_ }); quando = [string]$c.quando; saidas = $ss }
    foreach ($k in 'regiao', 'porto', 'pslug', 'portoSlug') { if ($nv.$k) { $x[$k] = [string]$nv.$k } }
    $x
  })
  return $d
}

# ---------------------------------------------------------------- execução
function Save-Estado {
  $Estado.inicializado = $true; $Estado.painel_v2 = $true; $Estado.ultima = $Agora.ToString('s')
  foreach ($k in @($Estado.lembretes.Keys)) { if ([string]$Estado.lembretes[$k] -lt $Agora.AddDays(-60).ToString('yyyy-MM-dd')) { $Estado.lembretes.Remove($k) } }
  $lim = $Agora.AddDays(-60).ToString('yyyy-MM-dd')
  foreach ($k in @($Estado.vistos.Keys)) { if ([string]$Estado.vistos[$k] -lt $lim) { $Estado.vistos.Remove($k) } }
  foreach ($k in @($Estado.fontes.Keys)) { $d = Get-Data $Estado.fontes[$k].quando; if (-not $d -or $d -lt $Agora.AddDays(-7)) { $Estado.fontes.Remove($k) } }
  $limP = $Agora.AddDays(-60)
  $guardar = @($Promos | Where-Object { $d = Get-Data $_.visto; $d -and $d -ge $limP } | Select-Object -Last 800)
  Save-Texto $ArqPro (ConvertTo-Json -InputObject $guardar -Depth 4)
  Save-Texto $ArqEst (ConvertTo-Json -InputObject $Estado -Depth 8)
}
function Invoke-Nuvem {
  # no GitHub: busca só o que é público e grava o precos.json do app. Sem planilha, sem avisos, sem nada pessoal.
  Write-Log '--- preços do app do celular ---'
  # na primeira vez no GitHub lê tudo na hora, sem aproveitar os horários das leituras feitas no PC
  $noGitHub = $env:GITHUB_ACTIONS -eq 'true'; $script:LerTudo = $noGitHub -and -not $Estado.nuvem; if ($noGitHub) { $Estado.nuvem = $Hoje }
  Update-Cambio
  $series = Update-Series
  $cal = Update-Calendario
  Update-Promocoes
  $aer = Update-AereoHist
  Save-Estado
  $d = [ordered]@{ gerado = $Agora.ToString('s') }
  $pub = Get-DadosPublicos $series $aer $cal
  foreach ($k in @($pub.Keys)) { $d[$k] = $pub[$k] }
  Save-Texto (Join-Path (Split-Path -Parent $Raiz) 'precos.json') (ConvertTo-Json -InputObject $d -Depth 10 -Compress)
  $lidas = @($d.fontes | Where-Object { $_.ok -and $_.ultimo_ok -eq $d.gerado }).Count; $ruins = @($d.fontes | Where-Object { -not $_.ok }).Count
  $nav = @($d.calendario | Where-Object { $_.quando -eq $d.gerado }).Count
  Write-Log ('fim: ' + $lidas + ' fontes lidas agora, ' + $ruins + ' com erro; ' + $nav + ' de ' + $d.calendario.Count + ' navios lidos agora; ' + $d.promos.Count + ' promoções.')
}

try { Invoke-Nuvem }
catch { Write-Log ('ERRO: ' + $_.Exception.Message + ' (linha ' + $_.InvocationInfo.ScriptLineNumber + ')'); exit 1 }
