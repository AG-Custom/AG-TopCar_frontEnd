import { api } from '../boot/axios'

export type LogoVariant = 'normal' | 'azul' | 'rosa' | 'personalizada'

export interface SiteAppearance {
  bannerUrl: string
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
  async uploadLogo(file: File): Promise<SiteAppearance> {
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post<SiteAppearance>('/api/administracao/aparencia/logo', form)
    return data
  },
}
