import api from '@/services/api.js'

const state = {
  token: localStorage.getItem('token') || null,
  user: JSON.parse(localStorage.getItem('user')) || null,
}

const mutations = {
  SET_TOKEN(state, token) {
    state.token = token
    localStorage.setItem('token', token)
  },
  CLEAR_TOKEN(state) {
    state.token = null
    localStorage.removeItem('token')
  },
  SET_USER(state, user) {
    state.user = user
    localStorage.setItem('user', JSON.stringify(user))
  },
}

const actions = {
  async login({ commit }, credentials) {
    try {
      const response = await api.post('/auth/login', {
        email: credentials.email,
        senha: credentials.senha,
      })

      const { token, profissional } = response.data
      commit('SET_TOKEN', token)
      commit('SET_USER', profissional)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.erro || 'Erro ao fazer login',
      }
    }
  },
  async logout({ commit }) {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      console.error(error)
    } finally {
      commit('CLEAR_TOKEN')
      commit('SET_USER', null)
    }
  },
}

const getters = {
  isAuthenticated: (state) => !!state.token,
  user: (state) => state.user,
  token: (state) => state.token,
  perfil: (state) => state.user?.perfil,
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
}
