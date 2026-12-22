// Scripts da tela de listagem de situações em cards e busca de situações

const LIST_COLUMNS = 'id, created_at, name, state, municipality, location, solved';
const MAX_ROWS = 1000;

const searchForm = document.querySelector('.search-bar');
const searchButton = searchForm.querySelector('button[type="submit"]');
const resultsSummary = document.getElementById('results-summary');
const issueList = document.getElementById('issue-list');

let lastRequestId = 0;

function createIssueCard(issue) {
    const item = document.createElement('li');

    const card = document.createElement('a');
    card.className = 'issue-card';
    card.href = `issue.html?id=${encodeURIComponent(issue.id)}`;

    const title = document.createElement('h2');
    title.className = 'issue-card-title';
    title.textContent = issue.name;

    const address = document.createElement('p');
    address.className = 'issue-card-address';
    address.textContent = issue.location;

    card.append(title, createPlaceLine(issue.state, issue.municipality), address, createStatusBadge(issue.solved));
    item.append(card);
    return item;
}

function renderIssues(issues, reachedLimit) {
    issueList.replaceChildren(...issues.map(createIssueCard));

    if (issues.length === 0) {
        resultsSummary.textContent = 'Nenhuma situação encontrada com esses filtros.';
        return;
    }

    const noun = issues.length === 1 ? 'situação encontrada' : 'situações encontradas';
    resultsSummary.textContent = `${issues.length} ${noun}`;
    if (reachedLimit) {
        resultsSummary.textContent += ' (resultado limitado, refine a busca para ver mais)';
    }
}

async function searchIssues() {
    const requestId = ++lastRequestId;

    const state = stateSelect.value;
    const status = document.getElementById('status').value;
    const keywords = normalizeText(document.getElementById('keyword').value).split(/\s+/).filter(Boolean);

    const typedCity = cityInput.value.trim();
    const municipality = typedCity ? findCity(typedCity) || typedCity : '';

    searchButton.disabled = true;
    resultsSummary.textContent = 'Carregando situações...';
    issueList.replaceChildren();

    try {
        let query = db
            .from('issues')
            .select(LIST_COLUMNS)
            .eq('published', true)
            .order('state')
            .order('municipality')
            .limit(MAX_ROWS);

        if (state) query = query.eq('state', state);
        if (municipality) query = query.eq('municipality', municipality);
        if (status === 'solved') query = query.eq('solved', true);
        if (status === 'unsolved') query = query.eq('solved', false);

        const { data, error } = await query;
        if (error) throw error;
        if (requestId !== lastRequestId) return;

        const issues = data
            .filter((issue) => matchesKeywords(issue.name, keywords))
            .sort(compareIssues);

        renderIssues(issues, data.length === MAX_ROWS);
    } catch (error) {
        console.error('Error searching issues:', error);
        if (requestId !== lastRequestId) return;
        resultsSummary.textContent = 'Não foi possível carregar as situações. Tente novamente em instantes.';
    } finally {
        if (requestId === lastRequestId) searchButton.disabled = false;
    }
}

searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    searchIssues();
});