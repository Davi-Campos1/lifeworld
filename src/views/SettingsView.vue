
<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Download,
  Upload,
  ShieldCheck,
  HardDrive,
  Info,
  Trash2,
  FileJson,
  AlertTriangle,
  CheckCircle2
} from 'lucide-vue-next'

const fileInput = ref<HTMLInputElement | null>(null)
const message = ref('')
const messageType = ref<'success' | 'error'>('success')

const storageSize = computed(() => {
  let total = 0

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key) continue

    const value = localStorage.getItem(key) ?? ''
    total += key.length + value.length
  }

  return (total * 2 / 1024).toFixed(2)
})

const storageItems = computed(() => localStorage.length)

function showMessage(text: string, type: 'success' | 'error' = 'success') {
  message.value = text
  messageType.value = type
}

function exportBackup() {
  try {
    const data: Record<string, string> = {}

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key) continue

      const value = localStorage.getItem(key)
      if (value !== null) data[key] = value
    }

    const backup = {
      app: 'LifeWorld',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      data
    }

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: 'application/json' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `lifeworld-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()

    URL.revokeObjectURL(url)

    showMessage('Backup exportado com sucesso!')
  } catch {
    showMessage('Não foi possível exportar os dados.', 'error')
  }
}

function openImport() {
  fileInput.value?.click()
}

async function importBackup(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  try {
    const content = await file.text()
    const backup = JSON.parse(content)

    if (
      backup.app !== 'LifeWorld' ||
      !backup.data ||
      typeof backup.data !== 'object' ||
      Array.isArray(backup.data)
    ) {
      throw new Error('Arquivo inválido')
    }

    const validEntries = Object.entries(backup.data)

    if (!validEntries.every(([key, value]) =>
      typeof key === 'string' && typeof value === 'string'
    )) {
      throw new Error('Dados inválidos')
    }

    const confirmed = window.confirm(
      'Restaurar este backup substituirá os dados atuais do LifeWorld. Deseja continuar?'
    )

    if (!confirmed) return

    localStorage.clear()

    for (const [key, value] of validEntries) {
      localStorage.setItem(key, String(value))
    }

    showMessage('Backup restaurado! A página será atualizada.')

    setTimeout(() => window.location.reload(), 1200)
  } catch {
    showMessage(
      'Não foi possível importar. Verifique se o arquivo é um backup válido do LifeWorld.',
      'error'
    )
  } finally {
    input.value = ''
  }
}

function clearData() {
  const confirmed = window.confirm(
    'ATENÇÃO: isso apagará permanentemente todos os dados armazenados pelo LifeWorld neste navegador. Você já fez um backup?'
  )

  if (!confirmed) return

  localStorage.clear()
  window.location.reload()
}
</script>

<template>
  <div class="page">
    <span class="eyebrow">SEU ESPAÇO</span>
    <h1>Configurações</h1>
    <p class="subtitle">
      Cuide dos seus dados e acompanhe as informações do aplicativo.
    </p>

    <div v-if="message" class="message" :class="messageType">
      <CheckCircle2 v-if="messageType === 'success'" :size="18" />
      <AlertTriangle v-else :size="18" />
      {{ message }}
    </div>

    <section class="section">
      <div class="section-heading">
        <div class="section-icon">
          <ShieldCheck :size="21" />
        </div>
        <div>
          <h2>Seus dados</h2>
          <p>Seus dados ficam salvos neste navegador.</p>
        </div>
      </div>

      <div class="storage-card">
        <div class="storage-top">
          <div class="storage-icon">
            <HardDrive :size="20" />
          </div>
          <div class="storage-info">
            <strong>Armazenamento local</strong>
            <span>Dados salvos neste dispositivo</span>
          </div>
          <span class="status">Ativo</span>
        </div>

        <div class="storage-details">
          <div>
            <strong>{{ storageItems }}</strong>
            <span>itens armazenados</span>
          </div>
          <div>
            <strong>{{ storageSize }} KB</strong>
            <span>espaço utilizado</span>
          </div>
        </div>

        <div class="storage-warning">
          <AlertTriangle :size="17" />
          <p>
            Se você limpar os dados do navegador ou trocar de dispositivo,
            poderá perder seu progresso. Faça backups regularmente.
          </p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-heading">
        <div class="section-icon">
          <FileJson :size="21" />
        </div>
        <div>
          <h2>Backup e restauração</h2>
          <p>Proteja seu progresso no LifeWorld.</p>
        </div>
      </div>

      <div class="action-card">
        <div class="action-info">
          <div class="action-icon download">
            <Download :size="20" />
          </div>
          <div>
            <strong>Exportar backup</strong>
            <p>Salve suas tarefas, moedas e progresso em um arquivo.</p>
          </div>
        </div>

        <button class="action-button primary" @click="exportBackup">
          <Download :size="16" />
          Exportar
        </button>
      </div>

      <div class="action-card">
        <div class="action-info">
          <div class="action-icon upload">
            <Upload :size="20" />
          </div>
          <div>
            <strong>Importar backup</strong>
            <p>Recupere seus dados usando um arquivo salvo anteriormente.</p>
          </div>
        </div>

        <button class="action-button secondary" @click="openImport">
          <Upload :size="16" />
          Importar
        </button>

        <input
          ref="fileInput"
          type="file"
          accept=".json,application/json"
          hidden
          @change="importBackup"
        />
      </div>
    </section>

    <section class="section danger-section">
      <div class="section-heading">
        <div class="section-icon danger-icon">
          <Trash2 :size="20" />
        </div>
        <div>
          <h2>Zona de perigo</h2>
          <p>Ações que não podem ser desfeitas.</p>
        </div>
      </div>

      <div class="danger-card">
        <div>
          <strong>Apagar todos os dados</strong>
          <p>Remove o progresso armazenado neste navegador.</p>
        </div>

        <button class="delete-button" @click="clearData">
          <Trash2 :size="16" />
          Apagar
        </button>
      </div>
    </section>

    <section class="about-card">
      <div class="about-icon">
        <Info :size="21" />
      </div>
      <div>
        <h2>Sobre o LifeWorld</h2>
        <p>
          Um pequeno espaço para organizar sua rotina, cumprir objetivos
          e acompanhar seu próprio progresso.
        </p>
        <span>LifeWorld · Versão 1.0.0</span>
      </div>
    </section>

    <p class="footer-note">
      Feito para crescer um dia de cada vez.
    </p>
  </div>
</template>

<style scoped>
.page {
  width: 100%;
  min-width: 0;
  padding: 10px 0 35px;
}

.eyebrow {
  font-size: 9px;
  letter-spacing: 1.5px;
  color: #8a9b7d;
  font-weight: 800;
}

h1 {
  font: 38px Georgia, serif;
  color: #596b52;
  margin: 10px 0;
}

.subtitle {
  font-size: 13px;
  line-height: 1.6;
  color: #92988b;
  margin-bottom: 30px;
}

.section {
  margin-top: 30px;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 16px;
}

.section-icon {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: #edf1e8;
  color: #718267;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.section-heading h2 {
  font: 21px Georgia, serif;
  color: #596b52;
  margin: 0 0 4px;
}

.section-heading p {
  font-size: 11px;
  color: #969b90;
  margin: 0;
}

.storage-card,
.action-card,
.danger-card,
.about-card {
  background: #fffefa;
  border: 1px solid #eceee6;
  border-radius: 18px;
}

.storage-card {
  padding: 20px;
}

.storage-top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.storage-icon,
.action-icon {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.storage-icon {
  background: #f0f2e9;
  color: #77866b;
}

.storage-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.storage-info strong,
.action-info strong,
.danger-card strong {
  font-size: 13px;
  color: #596b52;
}

.storage-info span {
  font-size: 11px;
  color: #9a9e93;
}

.status {
  margin-left: auto;
  color: #66845e;
  background: #edf4e9;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 800;
}

.storage-details {
  display: flex;
  gap: 45px;
  border-top: 1px solid #eff0e9;
  margin-top: 20px;
  padding-top: 17px;
}

.storage-details div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.storage-details strong {
  color: #64745a;
  font-size: 19px;
  font-family: Georgia, serif;
}

.storage-details span {
  color: #9a9e93;
  font-size: 10px;
}

.storage-warning {
  display: flex;
  gap: 9px;
  align-items: flex-start;
  background: #faf5e9;
  color: #a18a5d;
  padding: 12px;
  border-radius: 12px;
  margin-top: 18px;
}

.storage-warning svg {
  flex-shrink: 0;
  margin-top: 1px;
}

.storage-warning p {
  font-size: 11px;
  line-height: 1.5;
  margin: 0;
}

.action-card {
  padding: 17px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 12px;
}

.action-info {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.action-info p,
.danger-card p {
  font-size: 11px;
  line-height: 1.5;
  color: #999d92;
  margin: 5px 0 0;
}

.action-icon.download {
  background: #edf3e9;
  color: #778b6c;
}

.action-icon.upload {
  background: #f0edf7;
  color: #9384b3;
}

.action-button,
.delete-button {
  border: none;
  border-radius: 11px;
  padding: 10px 13px;
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  flex-shrink: 0;
  transition: 0.2s;
}

.action-button:hover,
.delete-button:hover {
  transform: translateY(-2px);
}

.primary {
  background: #718468;
  color: white;
}

.secondary {
  background: #f0edf7;
  color: #8173a2;
}

.danger-icon {
  background: #f8eeee;
  color: #b87979;
}

.danger-card {
  padding: 17px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.delete-button {
  background: #f8eeee;
  color: #b87979;
}

.about-card {
  margin-top: 30px;
  padding: 20px;
  display: flex;
  gap: 14px;
  align-items: flex-start;
  background: #f6f7f0;
}

.about-icon {
  color: #87977b;
  flex-shrink: 0;
}

.about-card h2 {
  font: 20px Georgia, serif;
  color: #64745a;
  margin: 0 0 8px;
}

.about-card p {
  font-size: 11px;
  line-height: 1.6;
  color: #92988b;
  margin: 0 0 12px;
}

.about-card span {
  font-size: 10px;
  color: #87977b;
  font-weight: 800;
}

.message {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 13px 15px;
  border-radius: 12px;
  font-size: 12px;
  margin-bottom: 20px;
}

.message.success {
  background: #edf4e9;
  color: #66845e;
}

.message.error {
  background: #f9eeee;
  color: #b87979;
}

.footer-note {
  text-align: center;
  font: italic 12px Georgia, serif;
  color: #a0a695;
  margin-top: 28px;
}

@media (max-width: 600px) {
  .page {
    padding-top: 5px;
  }

  h1 {
    font-size: 32px;
  }

  .section-heading h2 {
    font-size: 19px;
  }

  .storage-card {
    padding: 16px;
  }

  .storage-details {
    gap: 30px;
  }

  .action-card {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .action-button {
    margin-left: 54px;
  }
}

@media (max-width: 380px) {
  .storage-details {
    gap: 20px;
  }

  .storage-top {
    flex-wrap: wrap;
  }

  .status {
    margin-left: auto;
  }

  .danger-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .action-info {
    align-items: flex-start;
  }
}
</style>
