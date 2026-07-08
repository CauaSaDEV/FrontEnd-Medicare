import api from '@/services/api.js'

const state = {
  atendimentos: [],
  atendimentoAtual: null,
  loading: false,
  error: null,
}

const mutations = {
  SET_LOADING(state, status) {
    state.loading = status
  },

  SET_ERROR(state, error) {
    state.error = error
  },

  SET_ATENDIMENTOS(state, atendimentos) {
    state.atendimentos = atendimentos
  },

  SET_ATENDIMENTO(state, atendimento) {
    state.atendimentoAtual = atendimento
  },

  ADD_ATENDIMENTO(state, atendimento) {
    state.atendimentos.push(atendimento)
  },

  UPDATE_ATENDIMENTO(state, atendimento) {
    const index = state.atendimentos.findIndex((a) => a.id === atendimento.id)
    if (index !== -1) state.atendimentos.splice(index, 1, atendimento)
    state.atendimentoAtual = atendimento
  },
}

const actions = {
  async fetchAtendimentos({ commit }, { consultaId } = {}) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = consultaId
        ? await api.get('/atendimentos', { params: { consultaId } })
        : await api.get('/atendimentos')

      commit('SET_ATENDIMENTOS', response.data)
    } catch (error) {
      commit('SET_ERROR', error.response?.data?.erro || 'Erro ao carregar atendimentos.')
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async fetchAtendimento({ commit }, id) {
  commit('SET_LOADING', true)
  commit('SET_ERROR', null)

  try {
    const response = await api.get(`/consultas/${id}`)
    const dadosConsulta = response.data

   
    let atendimento = dadosConsulta?.atendimento || null

    if (!atendimento) {
      try {
        const responseAtend = await api.get(`/atendimentos?consultaId=${id}`)
        if (responseAtend.data && responseAtend.data.length > 0) {
          atendimento = responseAtend.data[0]
        }
      } catch (err) {
        console.warn('Esta consulta ainda não possui um registro clínico de atendimento criado.', err)
      }
    }

    commit('SET_ATENDIMENTO', atendimento)
    
    return { success: true, data: atendimento }

  } catch (error) {
    console.error('Erro crítico na busca do atendimento:', error)
    return {
      success: false,
      message: error.response?.data?.erro || 'Erro ao buscar dados da consulta/atendimento.',
    }
  } finally {
    commit('SET_LOADING', false)
  }
},

  async criarAtendimento({ commit, dispatch }, dados) {
    try {
      const response = await api.post('/atendimentos', dados)

      commit('ADD_ATENDIMENTO', response.data)

      if (dados?.consultaId) {
        await dispatch('fetchAtendimentos', { consultaId: dados.consultaId })
      } else {
        await dispatch('fetchAtendimentos')
      }

      return { success: true, data: response.data }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.erro || 'Erro ao criar atendimento.',
      }
    }
  },

  async updateAtendimento({ commit, dispatch }, dados) {
    const { id } = dados || {}
    if (!id) {
      return { success: false, message: 'ID do atendimento é obrigatório.' }
    }

    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/atendimentos/${id}`, dados)
      commit('UPDATE_ATENDIMENTO', response.data)

      if (dados?.consultaId) {
        await dispatch('fetchAtendimentos', { consultaId: dados.consultaId })
      }

      return { success: true, data: response.data }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.erro || 'Erro ao atualizar atendimento.',
      }
    } finally {
      commit('SET_LOADING', false)
    }
  },
}

const getters = {
  atendimentos: (state) => state.atendimentos,
  atendimentoAtual: (state) => state.atendimentoAtual,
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
