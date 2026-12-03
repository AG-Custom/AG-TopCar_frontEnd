import { ref } from 'vue'
import { appearanceService, type SiteAppearance } from '../services/appearance.service'

const appearance = ref<SiteAppearance>({
  bannerUrl: '/images/topcar-showroom.png',
  banners: [{ id: null, url: '/images/topcar-showroom.png' }],
  mostrarTextoBanner: true,
  logoAtiva: 'normal',
  logoUrl: '/logo/Logo.jpeg',
  logos: { normal: '/logo/Logo.jpeg' },
})
let pending: Promise<void> | null = null

export function useAppearance() {
  async function load() {
    pending ??= appearanceService.get().then(result => { appearance.value = result }).finally(() => { pending = null })
    await pending
  }

  function set(result: SiteAppearance) { appearance.value = result }

  return { appearance, load, set }
}
