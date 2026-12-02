<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useNotificacao } from '../composables/useNotificacao'
import { useAppearance } from '../composables/useAppearance'

const router = useRouter()
const { user, logout } = useAuth()
const notificacao = useNotificacao()
const { appearance, load } = useAppearance()
onMounted(() => { void load().catch(() => {}) })

async function signOut() {
  try { await logout() }
  catch { notificacao.erro('Sessão local encerrada. Não foi possível confirmar o logout no servidor.') }
  finally { await router.push('/administracao/entrar') }
}
</script>

<template>
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <RouterLink to="/" class="brand" aria-label="TopCar, início"><span class="brand-logo-frame" :class="{ 'brand-logo-frame--seasonal': appearance.logoAtiva === 'azul' || appearance.logoAtiva === 'rosa', 'brand-logo-frame--custom': appearance.logoAtiva === 'personalizada' }"><img :src="appearance.logoUrl" alt="TopCar Automóveis" /></span></RouterLink>
      <nav aria-label="Painel administrativo">
        <RouterLink to="/administracao">Painel</RouterLink>
        <RouterLink to="/administracao/estoque">Estoque</RouterLink>
        <RouterLink to="/administracao/veiculos">Veículos</RouterLink>
        <RouterLink v-if="user?.permissions.includes('usuarios.gerenciar')" to="/administracao/usuarios">Usuários</RouterLink>
        <RouterLink v-if="user?.role === 'Administrador'" to="/administracao/aparencia">Aparência</RouterLink>
        <RouterLink to="/">Ver catálogo</RouterLink>
      </nav>
      <div class="admin-account">
        <span>{{ user?.name }}</span>
        <small>{{ user?.role === 'Administrador' ? 'Administrador' : 'Vendedor' }}</small>
        <q-btn type="button" color="secondary" label="Sair" @click="signOut" />
      </div>
    </aside>
    <main class="admin-content"><RouterView /></main>
  </div>
</template>
