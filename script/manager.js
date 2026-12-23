// Scripts relacionados aos gestores

const FILTERS = {
    all: (query) => query,
    awaiting: (query) => query.eq('published', false).eq('rejected', false),
    published: (query) => query.eq('published', true),
    rejected: (query) => query.eq('rejected', true),
};
const DEFAULT_FILTER = 'all';

const EMPTY_MESSAGES = {
    all: 'Nenhuma situação cadastrada ainda.',
    awaiting: 'Nenhuma situação aguardando publicação.',
    published: 'Nenhuma situação publicada.',
    rejected: 'Nenhuma situação rejeitada.',
};

const tabs = document.querySelectorAll('.navbar a[data-filter]');
const resultsSummary = document.getElementById('results-summary');
const issueList = document.getElementById('issue-list');

let lastRequestId = 0;

function getCurrentFilter() {
    const name = window.location.hash.slice(1);
    return Object.hasOwn(FILTERS, name) ? name : DEFAULT_FILTER;
}

function markActiveTab(filterName) {
    tabs.forEach((tab) => {
        if (tab.dataset.filter === filterName) {
            tab.setAttribute('aria-current', 'page');
        } else {
            tab.removeAttribute('aria-current');
        }
    });
}

async function loadIssues() {
    const requestId = ++lastRequestId;
    const filterName = getCurrentFilter();
    markActiveTab(filterName);

    resultsSummary.textContent = 'Carregando situações...';
    issueList.replaceChildren();

    try {
        const query = db
            .from('issues')
            .select(ISSUE_LIST_COLUMNS)
            .order('state')
            .order('municipality')
            .limit(MAX_LIST_ROWS);

        const { data, error } = await FILTERS[filterName](query);
        if (error) throw error;
        if (requestId !== lastRequestId) return;

        renderIssueList({
            listElement: issueList,
            summaryElement: resultsSummary,
            issues: data.sort(compareIssues),
            reachedLimit: data.length === MAX_LIST_ROWS,
            detailPage: 'manager-issue.html',
            emptyMessage: EMPTY_MESSAGES[filterName],
        });
    } catch (error) {
        console.error('Erro ao carregar situações:', error);
        if (requestId !== lastRequestId) return;
        resultsSummary.textContent = 'Não foi possível carregar as situações. Tente novamente em instantes.';
    }
}

managerAccess.then((allowed) => {
    if (!allowed) return;
    window.addEventListener('hashchange', loadIssues);
    loadIssues();
});