import api from '@/services/api'

const state = {
  consultasGerais: [], // Guardará o array bruto com as 15+ consultas que você mandou
  loading: false
}

const getters = {
  listaGeral: state => state.consultasGerais,
  isLoading: state => state.loading
}

const mutations = {
  SET_CONSULTAS(state, payload) { state.consultasGerais = payload },
  SET_LOADING(state, status) { state.loading = status }
}

const actions = {
  async carregarTodosOsRelatorios({ commit }) {
    commit('SET_LOADING', true)
    try {
      // Faz apenas uma requisição para pegar todas as consultas com os Includes do Sequelize
      const resposta = await api.get('/consultas') // <-- Ajuste para sua rota que devolve aquele JSON de consultas
      commit('SET_CONSULTAS', resposta.data)
    } catch (error) {
      console.error('Erro ao buscar consultas para o relatório:', error)
    } finally {
      commit('SET_LOADING', false)
    }
  }
}

export default { namespaced: true, state, getters, mutations, actions }