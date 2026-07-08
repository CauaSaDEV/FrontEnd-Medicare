<template>
    <div>
        <div v-if="loading" class="text-center py-4">
            <div class="spinner-border text-primary"></div>
        </div>

        <table v-else class="table table-hover">
            <thead class="table-light">
                <tr>
                    <th v-for="col in colunas" :key="col.key">{{ col.label }}</th>
                    <th v-if="$slots.acoes" class="text-end">Ações</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="item in dados" :key="item.id">
                    <td v-for="col in colunas" :key="col.key">{{ item[col.key] }}</td>
                    <td v-if="$slots.acoes" class="text-end">
                        <slot name="acoes" :item="item"></slot>
                    </td>
                </tr>
            </tbody>
        </table>

        <p v-if="!loading && dados.length === 0" class="text-muted">{{ mensagemVazio }}</p>
    </div>
</template>
<script setup>
defineProps({
    colunas: { type: Array, required: true },
    dados: { type: Array, required: true },
    loading: { type: Boolean, default: false },
    mensagemVazio: { type: String, default: 'Nenhum registro encontrado.' }
})
</script>
