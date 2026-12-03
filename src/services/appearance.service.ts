import { api } from '../boot/axios'

export type LogoVariant = 'normal' | 'azul' | 'rosa' | 'personalizada'

export interface BannerAppearance { id: number | null; url: string }

export interface SiteAppearance {
  bannerUrl: string
  banners: BannerAppearance[]
  mostrarTextoBanner: boolean
  logoAtiva: LogoVariant
  logoUrl: string
  logos: Partial<Record<LogoVariant, string>>
}

export const appearanceService = {
  async get(): Promise<SiteAppearance> {
    const { data } = await api.get<SiteAppearance>('/api/aparencia')
    return data
  },
  async update(input: Pick<SiteAppearance, 'mostrarTextoBanner' | 'logoAtiva'>): Promise<SiteAppearance> {
    const { data } = await api.put<SiteAppearance>('/api/administracao/aparencia', input)
    return data
  },
  async uploadBanner(file: File): Promise<SiteAppearance> {
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post<SiteAppearance>('/api/administracao/aparencia/banner', form)
    return data
  },
  async addBanner(file: File): Promise<SiteAppearance> {
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post<SiteAppearance>('/api/administracao/aparencia/banners', form)
    return data
  },
  async removeBanner(id: number): Promise<SiteAppearance> {
    const { data } = await api.delete<SiteAppearance>(`/api/administracao/aparencia/banners/${id}`)
    return data
  },
  async uploadLogo(file: File): Promise<SiteAppearance> {
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post<SiteAppearance>('/api/administracao/aparencia/logo', form)
    return data
  },
}
