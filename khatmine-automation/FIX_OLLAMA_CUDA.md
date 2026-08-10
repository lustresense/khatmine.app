# 🔧 FIX: Ollama CUDA Setup untuk RTX 3050

**Status Sekarang:**
- ✅ NVIDIA Driver 591.44 installed
- ✅ CUDA 13.1 detected
- ✅ RTX 3050 GPU active (4GB VRAM)
- ❌ Ollama not in PATH

## 🚨 Quick Fix (5 menit)

### Option 1: Uninstall & Reinstall (RECOMMENDED)

**Step 1: Clean uninstall**
```powershell
# Open PowerShell as Administrator (Win + X → PS Admin)

# Stop Ollama service
sc.exe stop Ollama
sc.exe delete Ollama

# Delete installation
Remove-Item "C:\Users\$env:USERNAME\AppData\Local\Ollama" -Recurse -Force
Remove-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall" -Name "Ollama" -Force
```

**Step 2: Download & Install Fresh**
```powershell
# Go to https://ollama.com/download
# Download Windows installer (.exe)

# Or via command:
irm https://ollama.com/install.ps1 | iex
```

**Step 3: Verify Installation**
```powershell
# Refresh PowerShell environment
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# Test
ollama --version
# Should show: ollama version X.X.X
```

**Step 4: Start Ollama Server with GPU**
```powershell
# PowerShell as Admin
ollama serve

# Should see: "Could not connect to GPU" → "Using CPU"
# OR "GPU support enabled"
```

### Option 2: Manual Path Fix (If reinstall fails)

**Find Ollama installation:**
```powershell
# Search for ollama.exe
Get-ChildItem -Path "C:\" -Filter "ollama.exe" -Recurse -Force

# Likely locations:
# C:\Users\<YourUsername>\AppData\Local\Programs\Ollama\ollama.exe
# C:\Program Files\Ollama\ollama.exe
```

**Add to Windows PATH:**
1. `Win + X` → System → Advanced → **Environment Variables**
2. Click **Path** → Edit
3. Click **New** → Paste: `C:\Users\YourUsername\AppData\Local\Programs\Ollama`
4. **OK** → **OK** → Restart PowerShell

**Verify:**
```powershell
ollama --version
```

## 🎯 Force GPU Usage

**Once Ollama is installed, ensure GPU:**

```powershell
# Check GPU detection
ollama ps

# Set CUDA explicitly
$env:CUDA_VISIBLE_DEVICES = "0"
$env:OLLAMA_GPU = "1"

# Start server
ollama serve
```

**Expected output:**
```
Loading model 'qwen2.5'...
CUDA Compute Capability: 8.6 ✓
GPU Memory: 4.0 GiB
```

## ✅ Complete Setup After Fix

```powershell
# 1. Verify
ollama --version

# 2. Download model
ollama pull qwen2.5:1b

# 3. Set 2GB VRAM limit
[Environment]::SetEnvironmentVariable('OLLAMA_MAX_VRAM', '2147483648', 'Machine')

# 4. Restart PowerShell (as Admin) & start
ollama serve

# 5. In other PowerShell window, test
ollama run qwen2.5:1b "hello"
```

## 🐛 If Still Not Working

```powershell
# Debug: Check full Ollama status
ollama ps
ollama show qwen2.5:1b

# Manual GPU test
$env:CUDA_VISIBLE_DEVICES = "0"
ollama run qwen2.5:1b --verbose

# Check debug logs
Get-Content "$env:APPDATA\Ollama\*.log" | Select-Object -Last 50
```

## 📋 Troubleshooting Chart

| Issue | Fix |
|-------|-----|
| `ollama not found` | Add to PATH or reinstall |
| `GPU not detected` | $env:CUDA_VISIBLE_DEVICES = "0" |
| `Out of memory` | Reduce OLLAMA_MAX_VRAM or use smaller model |
| `Connection refused` | ollama serve not running |
| `Very slow inference` | Check Task Manager → GPU usage |

---

**Done? Run:** `ollama run qwen2.5:1b`

Then install Cline VS Code extension → Connect to localhost:11434 ✨
