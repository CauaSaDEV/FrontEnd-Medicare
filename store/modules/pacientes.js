import api from '@/services/api.js'

const state = {
    pacientes: [],
    historicoAtual: [],
    loading: false,
    error: null,
}

const mutations = {
    SET_LOADING(state, status) {
        state.loading = status
    },
    SET_PACIENTES(state, pacientes) {
        state.pacientes = pacientes
    },
    SET_HISTORICO(state, historico) {
        state.historicoAtual = historico
    },
    ADD_PACIENTES(state, pacientes) {
        state.pacientes.push(pacientes)
    },
    UPDATE_PACIENTE(state, pacienteAtt) {
        const index = state.pacientes.findIndex((p) => p.id === pacienteAtt.id)

        if (index != -1) {
            state.pacientes.splice(index, 1, pacienteAtt)
        }
    },
    DELETE_PACIENTE(state, pacienteId) {
        state.pacientes = state.pacientes.filter((p) => p.id != pacienteId)
    },
    SET_ERROR(state, error) {
        state.error = error
    },
}

const actions = {
    async fetchPacientes({ commit }) {
        commit('SET_LOADING', true)
        commit('SET_ERROR', null)

        try {
            const response = await api.get('/pacientes')
            commit('SET_PACIENTES', response.data)
        } catch (error) {
            console.error('Erro ao buscar pacientes: ', error)
            commit('SET_ERROR', error.response?.data?.erro || 'Erro ao carregar lista de pacientes')
        } finally {
            commit('SET_LOADING', false)
        }
    },
    async buscarPaciente(_, id) {
        try {
            const response = await api.get(`/pacientes/${id}`)
            return { success: true, data: response.data }
        } catch (error) {
            return { success: false, message: error.response?.data?.erro || 'Erro ao buscar paciente' }
        }
    },
    async fetchHistoricoByid({ commit }, pacienteId) {
        commit('SET_LOADING', true)
        commit('SET_ERROR', null)
        try {
            const response = await api.get(`/pacientes/${pacienteId}/historico`)
            commit('SET_HISTORICO', response.data)
        } catch (error) {
            commit('SET_ERROR', 'Erro ao carregar histórico do paciente')
        } finally {
            commit('SET_LOADING', false)
        }
    },


    async createPacientes({ commit }, paciente) {
        try {
            const response = await api.post('/pacientes', paciente)
            commit('ADD_PACIENTES', response.data)
            return { success: true, message: 'Paciente criado com sucesso!' }
        } catch (error) {
            console.error('Erro ao criar paciente: ', error)
            return {
                success: false,
                message: error.response?.data?.erro || 'Erro ao criar paciente',
            }
        }
    },
    async updatePaciente({ commit }, paciente) {
        try {
            const response = await api.put(`/pacientes/${paciente.id}`, paciente)
            commit('UPDATE_PACIENTE', paciente)
            return { success: true, message: 'Paciente atualizado com sucesso' }

        } catch (error) {
            console.error('Erro ao atualizar paciente: ', error)
            return {
                success: false,
                message: error.response?.data?.erro || 'Erro ao atualizar paciente',
            }

        }
    },
    async deletarPaciente({ commit }, pacienteId) {
        try {
            await api.delete(`/pacientes/${pacienteId}`)
            commit('DELETE_PACIENTE', pacienteId)
            return { success: true }
        } catch (error) {
            console.error('Erro ao deletar paciente: ', error)
            return {
                success: false,
                message: error.response?.data?.erro || 'Erro ao deletar paciente'
            }

        }
    },
}

const getters = {
    pacientes: (state) => state.pacientes,
    loading: (state) => state.loading,
    error: (state) => state.error,
    historico: (state) => state.historicoAtual,
}

export default {
    namespaced: true,
    state,
    mutations,
    actions,
    getters
}