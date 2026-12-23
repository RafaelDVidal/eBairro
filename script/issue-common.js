// Scripts de detalhamento de situações e outros

const STATE_NAMES = {
    AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará',
    DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão',
    MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará',
    PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro',
    RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima',
    SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins',
};

const STATUS_LABELS = { solved: 'Resolvido', unsolved: 'Pendente' };

const PIN_ICON = '<svg class="pin-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>';

const textCollator = new Intl.Collator('pt-BR', { sensitivity: 'base' });

function getStateName(code) {
    return STATE_NAMES[code] || code;
}

function normalizeText(text) {
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function matchesKeywords(issueName, keywords) {
    const name = normalizeText(issueName);
    return keywords.every((word) => name.includes(word));
}

function compareIssues(a, b) {
    return (
        textCollator.compare(getStateName(a.state), getStateName(b.state)) ||
        textCollator.compare(a.municipality, b.municipality) ||
        new Date(b.created_at) - new Date(a.created_at)
    );
}

function createStatusBadge(isSolved) {
    const badge = document.createElement('span');
    badge.className = `status-badge status-badge--${isSolved ? 'solved' : 'unsolved'}`;
    badge.textContent = isSolved ? STATUS_LABELS.solved : STATUS_LABELS.unsolved;
    return badge;
}

function createPlaceLine(state, municipality) {
    const line = document.createElement('p');
    line.className = 'place-line';
    line.innerHTML = PIN_ICON;

    const text = document.createElement('span');
    text.textContent = `${municipality}, ${getStateName(state)}`;
    line.append(text);
    return line;
}

const ISSUE_LIST_COLUMNS = 'id, created_at, name, state, municipality, location, solved';
const MAX_LIST_ROWS = 1000;

const PUBLICATION_LABELS = { awaiting: 'Aguardando publicação', published: 'Publicada', rejected: 'Rejeitada' };

function getPublicationState(issue) {
    if (issue.rejected) return 'rejected';
    if (issue.published) return 'published';
    return 'awaiting';
}

function createPublicationBadge(issue) {
    const state = getPublicationState(issue);
    const badge = document.createElement('span');
    badge.className = `status-badge status-badge--${state}`;
    badge.textContent = PUBLICATION_LABELS[state];
    return badge;
}

function createIssueCard(issue, detailPage) {
    const item = document.createElement('li');

    const card = document.createElement('a');
    card.className = 'issue-card';
    card.href = `${detailPage}?id=${encodeURIComponent(issue.id)}`;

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

function renderIssueList({ listElement, summaryElement, issues, reachedLimit, detailPage, emptyMessage }) {
    listElement.replaceChildren(...issues.map((issue) => createIssueCard(issue, detailPage)));

    if (issues.length === 0) {
        summaryElement.textContent = emptyMessage || 'Nenhuma situação encontrada com esses filtros.';
        return;
    }

    const noun = issues.length === 1 ? 'situação encontrada' : 'situações encontradas';
    summaryElement.textContent = `${issues.length} ${noun}`;
    if (reachedLimit) {
        summaryElement.textContent += ' (resultado limitado, refine a busca para ver mais)';
    }
}

function formatDate(isoDate) {
    return new Date(isoDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
}

function isSafeUrl(text) {
    try {
        const url = new URL(text);
        return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
        return false;
    }
}

function addDetail(list, label, value, extraClass) {
    const term = document.createElement('dt');
    term.textContent = label;

    const description = document.createElement('dd');
    if (extraClass) description.className = extraClass;
    description.append(value);

    list.append(term, description);
}

function createLink(url) {
    if (!isSafeUrl(url)) return url;
    const anchor = document.createElement('a');
    anchor.className = 'detail-link';
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = url;
    return anchor;
}