import api from '@/services/api.js'

const state = {
    medicos: [],
    loading: false,
    error: null,
}

const mutations = {
    SET_LOADING(state, status) {
        state.loading = status
    },
    SET_MEDICOS(state, medicos) {
        state.medicos = medicos
    },
    SET_ERROR(state, error) {
        state.error = error
    },
}

const actions = {
    async fetchMedicos({ commit }) {
        commit('SET_LOADING', true)
        commit('SET_ERROR', null)

        try {
            const response = await api.get('/medicos')
            commit('SET_MEDICOS', response.data)
        } catch (error) {
            console.error('Erro ao buscar médicos: ', error)
            commit('SET_ERROR', error.response?.data?.erro || 'Erro ao carregar lista de médicos')
        } finally {
            commit('SET_LOADING', false)
        }
    },

    async buscarMedico(_, id) {
        try {
            const response = await api.get(`/medicos/${id}`)
            return { success: true, data: response.data }
        } catch (error) {
            return { success: false, message: error.response?.data?.erro || 'Erro ao buscar médico' }
        }
    },
}

const getters = {
    medicos: (state) => state.medicos,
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