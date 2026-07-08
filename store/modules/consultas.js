import api from '@/services/api.js'

const state = {
  consultas: [],
  loading: false,
  error: null,
}

const mutations = {
  SET_LOADING(state, status) {
    state.loading = status
  },
  SET_CONSULTAS(state, consultas) {
    state.consultas = consultas
  },
  SET_ERROR(state, error) {
    state.error = error
  },
  ADD_CONSULTA(state, consulta) {
    state.consultas.push(consulta)
  }
}

const actions = {
  async fetchConsultas({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    try {
      const response = await api.get('/consultas')
      commit('SET_CONSULTAS', response.data)
    } catch (error) {
      console.error(error)
      commit(
        'SET_ERROR',
        error.response?.data?.erro || 'Erro ao carregar consultas.'
      )
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async agendarConsulta({ commit }, dadosConsulta) {
    commit('SET_ERROR', null)
    try {
      const response = await api.post('/consultas', dadosConsulta)
      commit('ADD_CONSULTA', response.data)
      return { success: true, data: response.data }
    } catch (error) {
      const msgErro = error.response?.data?.erro || 'Erro ao agendar consulta.'
      commit('SET_ERROR', msgErro)
      return { success: false, message: msgErro }
    }
  },

  async buscarConsulta(_, id) {
    try {
      const response = await api.get(`/consultas/${id}`)
      return { success: true, data: response.data }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.erro || 'Erro ao buscar consulta.'
      }
    }
  },

  async atualizarStatusConsulta({ dispatch, commit }, { id, status }) {
    commit('SET_ERROR', null)
    try {
      const response = await api.patch(`/consultas/${id}/status`, { status }) // Conforme doc
      await dispatch('fetchConsultas')
      return { success: true, data: response.data }
    } catch (error) {
      const msgErro = error.response?.data?.erro || 'Erro ao atualizar status da consulta.'
      commit('SET_ERROR', msgErro)
      return { success: false, message: msgErro }
    }
  },

  async cancelarConsulta({ dispatch, commit }, { id, motivo_cancelamento }) {
    commit('SET_ERROR', null)
    try {
      const response = await api.patch(`/consultas/${id}/cancelar`, { motivo_cancelamento }) // Conforme doc
      await dispatch('fetchConsultas')
      return { success: true, data: response.data }
    } catch (error) {
      const msgErro = error.response?.data?.erro || 'Erro ao cancelar consulta.'
      commit('SET_ERROR', msgErro)
      return { success: false, message: msgErro }
    }
  }
}

const getters = {
  consultas: (state) => state.consultas,
  loading: (state) => state.loading,
  error: (state) => state.error,
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
}