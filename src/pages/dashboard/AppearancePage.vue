<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AdminPageHeader from '../../components/admin/AdminPageHeader.vue'
import { useAppearance } from '../../composables/useAppearance'
import { useNotificacao } from '../../composables/useNotificacao'
import { appearanceService, type LogoVariant } from '../../services/appearance.service'
import { getApiErrorMessage } from '../../utils/apiError'

const { appearance, load, set } = useAppearance()
const notify = useNotificacao()
const error = ref('')
const loading = ref(true)
const busy = ref(false)
const bannerFile = ref<File | null>(null)
const additionalBannerFile = ref<File | null>(null)
const logoFile = ref<File | null>(null)
const bannerInput = ref<HTMLInputElement | null>(null)
const additionalBannerInput = ref<HTMLInputElement | null>(null)
const logoInput = ref<HTMLInputElement | null>(null)
const selectedLogo = ref<LogoVariant>('normal')
const showBannerText = ref(true)
const banners = computed(() => appearance.value.banners?.length
  ? appearance.value.banners : [{ id: null, url: appearance.value.bannerUrl }])
const variants: Array<{ value: LogoVariant; label: string }> = [
  { value: 'normal', label: 'Normal' },
  { value: 'azul', label: 'Novembro Azul' },
  { value: 'rosa', label: 'Outubro Rosa' },
  { value: 'personalizada', label: 'Personalizada' },
]

function selectFile(event: Event, kind: 'banner' | 'additionalBanner' | 'logo') {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null
  if (file && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10_000_000)) {
    error.value = 'Selecione uma imagem JPG, PNG ou WebP de até 10 MB.'
    input.value = ''
    if (kind === 'banner') bannerFile.value = null
    else if (kind === 'additionalBanner') additionalBannerFile.value = null
    else logoFile.value = null
    return
  }
  error.value = ''
  if (kind === 'banner') bannerFile.value = file
  else if (kind === 'additionalBanner') additionalBannerFile.value = file
  else logoFile.value = file
}

onMounted(async () => {
  try {
    await load()
    selectedLogo.value = appearance.value.logoAtiva
    showBannerText.value = appearance.value.mostrarTextoBanner
  } catch (cause) { error.value = getApiErrorMessage(cause) }
  finally { loading.value = false }
})

async function save() {
  busy.value = true
  error.value = ''
  try {
    set(await appearanceService.update({ logoAtiva: selectedLogo.value, mostrarTextoBanner: showBannerText.value }))
    notify.sucesso('Aparência atualizada.')
  } catch (cause) { error.value = getApiErrorMessage(cause) }
  finally { busy.value = false }
}

async function uploadBanner() {
  if (!bannerFile.value) return
  busy.value = true
  error.value = ''
  try {
    set(await appearanceService.uploadBanner(bannerFile.value))
    bannerFile.value = null
    if (bannerInput.value) bannerInput.value.value = ''
    notify.sucesso('Imagem do banner atualizada.')
  } catch (cause) { error.value = getApiErrorMessage(cause) }
  finally { busy.value = false }
}

async function addBanner() {
  if (!additionalBannerFile.value || banners.value.length >= 5) return
  busy.value = true
  error.value = ''
  try {
    set(await appearanceService.addBanner(additionalBannerFile.value))
    additionalBannerFile.value = null
    if (additionalBannerInput.value) additionalBannerInput.value.value = ''
    notify.sucesso('Imagem adicionada ao carrossel.')
  } catch (cause) { error.value = getApiErrorMessage(cause) }
  finally { busy.value = false }
}

async function removeBanner(id: number) {
  busy.value = true
  error.value = ''
  try {
    set(await appearanceService.removeBanner(id))
    notify.sucesso('Imagem removida do carrossel.')
  } catch (cause) { error.value = getApiErrorMessage(cause) }
  finally { busy.value = false }
}

async function uploadLogo() {
  if (!logoFile.value) return
  busy.value = true
  error.value = ''
  try {
    set(await appearanceService.uploadLogo(logoFile.value))
    selectedLogo.value = 'personalizada'
    logoFile.value = null
    if (logoInput.value) logoInput.value.value = ''
    notify.sucesso('Logo personalizada ativada.')
  } catch (cause) { error.value = getApiErrorMessage(cause) }
  finally { busy.value = false }
}
</script>

<template>
  <section class="admin-page appearance-page">
    <AdminPageHeader title="Aparência do site" subtitle="Escolha o banner e a logo exibidos no site e no painel." />
    <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    <div v-if="loading" class="state-panel"><q-spinner size="30px" color="primary" /><p>Carregando aparência...</p></div>
    <template v-else>
      <div class="appearance-card">
        <div class="appearance-card-heading"><div><span class="section-label">Banner principal</span><h2>Imagens do banner</h2></div></div>
        <p>Use imagens horizontais de <strong>1920 × 720 px</strong> (proporção 8:3), em JPG, PNG ou WebP, com até 10 MB cada. Mantenha o assunto principal no centro para o corte em celulares. As imagens ficam no bucket R2.</p>
        <p>{{ banners.length }} de 5 imagens.</p>
        <div class="appearance-banners">
          <div v-for="(banner, index) in banners" :key="banner.id ?? 'principal'" class="appearance-banner-item">
            <img :src="banner.url" :alt="`Imagem ${index + 1} do banner`" />
            <div class="appearance-banner-item-footer">
              <strong>{{ index === 0 ? 'Imagem principal' : `Imagem ${index + 1}` }}</strong>
              <button v-if="banner.id !== null" type="button" class="appearance-remove-banner" :disabled="busy" :aria-label="`Remover imagem ${index + 1}`" @click="removeBanner(banner.id)">Remover</button>
            </div>
          </div>
        </div>
        <p class="appearance-hint">Substituir a imagem principal:</p>
        <div class="appearance-upload-row">
          <input ref="bannerInput" class="editor-file-input" type="file" accept=".jpg,.jpeg,.png,.webp" :disabled="busy" aria-label="Anexar imagem do banner" @change="selectFile($event, 'banner')" />
          <button type="button" class="btn btn-red" :disabled="!bannerFile || busy" @click="uploadBanner">Substituir</button>
        </div>
        <p class="appearance-hint">Adicionar uma imagem ao carrossel:</p>
        <div class="appearance-upload-row">
          <input ref="additionalBannerInput" class="editor-file-input" type="file" accept=".jpg,.jpeg,.png,.webp" :disabled="busy || banners.length >= 5" aria-label="Anexar imagem ao carrossel" @change="selectFile($event, 'additionalBanner')" />
          <button type="button" class="btn btn-dark" :disabled="!additionalBannerFile || busy || banners.length >= 5" @click="addBanner">Adicionar imagem</button>
        </div>
        <q-toggle v-model="showBannerText" label="Mostrar texto e botão sobre o banner" color="primary" :disable="busy" />
      </div>

      <div class="appearance-card">
        <div class="appearance-card-heading"><div><span class="section-label">Identidade visual</span><h2>Logo do sistema</h2></div></div>
        <p>Escolha a logo que aparece no site e no painel administrativo.</p>
        <div class="appearance-logos">
          <button v-for="variant in variants.filter(item => appearance.logos[item.value])" :key="variant.value" type="button"
            class="appearance-logo-option" :class="{ selected: selectedLogo === variant.value }"
            :aria-pressed="selectedLogo === variant.value" :disabled="busy" @click="selectedLogo = variant.value">
            <img :src="appearance.logos[variant.value]" :alt="`Logo ${variant.label}`" />
            <span>{{ variant.label }}</span>
          </button>
        </div>
        <div class="appearance-upload-row">
          <input ref="logoInput" class="editor-file-input" type="file" accept=".jpg,.jpeg,.png,.webp" :disabled="busy" aria-label="Anexar logo personalizada" @change="selectFile($event, 'logo')" />
          <button type="button" class="btn btn-dark" :disabled="!logoFile || busy" @click="uploadLogo">Enviar logo</button>
        </div>
        <p class="appearance-hint">Ao enviar uma logo personalizada, ela será ativada automaticamente.</p>
      </div>

      <button type="button" class="btn btn-red appearance-save" :disabled="busy" @click="save">Salvar aparência</button>
    </template>
  </section>
</template>
