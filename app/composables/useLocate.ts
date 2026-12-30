export function useLocate() {
  const busy = ref(false), error = ref('')
  function locate(done: (lat: number, lng: number) => void) {
    error.value = ''
    if (!navigator.geolocation) { error.value = '這個瀏覽器不支援定位，請直接移動地圖'; return }
    busy.value = true
    navigator.geolocation.getCurrentPosition(
      (p) => { busy.value = false; const { latitude: a, longitude: b } = p.coords; if (inTaiwan(a, b)) done(a, b); else error.value = '你現在的位置不在台灣，請直接移動地圖' },
      (e) => { busy.value = false; error.value = e.code === 1 ? '沒有定位權限，請到瀏覽器設定開啟，或直接移動地圖' : '抓不到位置，請直接移動地圖' },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 30_000 },
    )
  }
  return { busy, error, locate }
}
