// Scripts específicos para filtros de cards de situações e montagem dos cards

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