// Scripts relacionados a situações e banco

const searchForm = document.querySelector('.search-bar');
const searchButton = searchForm.querySelector('button[type="submit"]');
const resultsSummary = document.getElementById('results-summary');
const issueList = document.getElementById('issue-list');

let lastRequestId = 0;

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
            .select(ISSUE_LIST_COLUMNS)
            .eq('published', true)
            .order('state')
            .order('municipality')
            .limit(MAX_LIST_ROWS);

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

        renderIssueList({
            listElement: issueList,
            summaryElement: resultsSummary,
            issues,
            reachedLimit: data.length === MAX_LIST_ROWS,
            detailPage: 'issue.html',
        });
    } catch (error) {
        console.error('Erro ao carregar situações:', error);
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