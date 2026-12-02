<script setup lang="ts">
import { onMounted, ref } from 'vue'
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
const logoFile = ref<File | null>(null)
const bannerInput = ref<HTMLInputElement | null>(null)
const logoInput = ref<HTMLInputElement | null>(null)
const selectedLogo = ref<LogoVariant>('normal')
const showBannerText = ref(true)
const variants: Array<{ value: LogoVariant; label: string }> = [
  { value: 'normal', label: 'Normal' },
  { value: 'azul', label: 'Novembro Azul' },
  { value: 'rosa', label: 'Outubro Rosa' },
  { value: 'personalizada', label: 'Personalizada' },
]

function selectFile(event: Event, kind: 'banner' | 'logo') {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null
  if (file && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10_000_000)) {
    error.value = 'Selecione uma imagem JPG, PNG ou WebP de até 10 MB.'
    input.value = ''
    if (kind === 'banner') bannerFile.value = null
    else logoFile.value = null
    return
  }
  error.value = ''
  if (kind === 'banner') bannerFile.value = file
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
        <div class="appearance-card-heading"><div><span class="section-label">Banner principal</span><h2>Imagem de destaque</h2></div></div>
        <img class="appearance-banner-preview" :src="appearance.bannerUrl" alt="Imagem atual do banner principal" />
        <p>Envie uma imagem horizontal em JPG, PNG ou WebP de até 10 MB. A nova imagem ficará no bucket R2.</p>
        <div class="appearance-upload-row">
          <input ref="bannerInput" class="editor-file-input" type="file" accept=".jpg,.jpeg,.png,.webp" :disabled="busy" aria-label="Anexar imagem do banner" @change="selectFile($event, 'banner')" />
          <button type="button" class="btn btn-red" :disabled="!bannerFile || busy" @click="uploadBanner">Enviar banner</button>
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
