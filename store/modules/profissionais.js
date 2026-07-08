import api from '@/services/api.js'

const state = {
    profissionais: [],
    loading: false,
    error: null,
}

const mutations = {
    SET_LOADING(state, status) {
        state.loading = status
    },
    SET_PROFISSIONAIS(state, profissionais) {
        state.profissionais = profissionais
    },
    ADD_PROFISSIONAL(state, profissional) {
        state.profissionais.push(profissional)
    },
    UPDATE_PROFISSIONAL(state, profissionalAtt) {
        const index = state.profissionais.findIndex((p) => p.id === profissionalAtt.id)
        if (index !== -1) {
            state.profissionais.splice(index, 1, profissionalAtt)
        }
    },
    DELETE_PROFISSIONAL(state, profissionalId) {
        state.profissionais = state.profissionais.filter((p) => p.id !== profissionalId)
    },
    SET_ERROR(state, error) {
        state.error = error
    },
}

const actions = {
    async fetchProfissionais({ commit }) {
        commit('SET_LOADING', true)
        commit('SET_ERROR', null)

        try {
            const response = await api.get('/profissionais')
            commit('SET_PROFISSIONAIS', response.data)
        } catch (error) {
            commit('SET_ERROR', error.response?.data?.erro || 'Erro ao carregar lista de profissionais')
        } finally {
            commit('SET_LOADING', false)
        }
    },

    async buscarProfissional(_, id) {
        try {
            const response = await api.get(`/profissionais/${id}`)
            return { success: true, data: response.data }
        } catch (error) {
            return { success: false, message: error.response?.data?.erro || 'Erro ao buscar profissional' }
        }
    },

    async createProfissional({ commit }, profissional) {
        try {
            const response = await api.post('/profissionais', profissional)
            commit('ADD_PROFISSIONAL', response.data)
            return { success: true, message: 'Profissional criado com sucesso!' }
        } catch (error) {
            return { success: false, message: error.response?.data?.erro || 'Erro ao criar profissional' }
        }
    },

    async updateProfissional({ commit }, profissional) {
        try {
            await api.patch(`/profissionais/${profissional.id}`, profissional)
            commit('UPDATE_PROFISSIONAL', profissional)
            return { success: true, message: 'Profissional atualizado com sucesso' }
        } catch (error) {
            return { success: false, message: error.response?.data?.erro || 'Erro ao atualizar profissional' }
        }
    },

    async deletarProfissional({ commit }, profissionalId) {
    try {
        await api.delete(`/profissionais/${profissionalId}`)
        commit('DELETE_PROFISSIONAL', profissionalId)
        return { success: true, message: 'Profissional excluído com sucesso' }
    } catch (error) {
        return { success: false, message: error.response?.data?.erro || 'Erro ao excluir profissional' }
    }

    },
}

const getters = {
    profissionais: (state) => state.profissionais,
    loading: (state) => state.loading,
    error: (state) => state.error,
}

export default {
    namespaced: true,
    state,
    mutations,
    actions,
    getters
}