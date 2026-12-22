// Scripts de detalhamento de uma situação

const DETAIL_COLUMNS = 'id, created_at, name, description, link, state, municipality, location, reference_point, solved';

const issueContent = document.getElementById('issue-content');

function showMessage(text) {
    const message = document.createElement('p');
    message.className = 'state-message';
    message.textContent = text;
    issueContent.replaceChildren(message);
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

function renderIssue(issue) {
    const title = document.createElement('h1');
    title.textContent = issue.name;

    const details = document.createElement('dl');
    details.className = 'detail-list';
    addDetail(details, 'Endereço', issue.location);
    if (issue.reference_point) addDetail(details, 'Ponto de referência', issue.reference_point);
    addDetail(details, 'Descrição', issue.description, 'detail-text');
    if (issue.link) addDetail(details, 'Link', createLink(issue.link));
    addDetail(
        details,
        'Relatado em',
        new Date(issue.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
    );
    addDetail(details, 'Código', `#${issue.id}`);

    issueContent.replaceChildren(
        title,
        createPlaceLine(issue.state, issue.municipality),
        createStatusBadge(issue.solved),
        details
    );

    if (!issue.solved) {
        issueContent.append(createSolutionRequestBlock(issue.id));
    }
}

async function loadIssue() {
    const id = Number(new URLSearchParams(window.location.search).get('id'));
    if (!Number.isInteger(id) || id <= 0) {
        showMessage('Situação não encontrada.');
        return;
    }

    try {
        const { data, error } = await db
            .from('issues')
            .select(DETAIL_COLUMNS)
            .eq('id', id)
            .eq('published', true)
            .maybeSingle();
        if (error) throw error;

        if (!data) {
            showMessage('Situação não encontrada.');
            return;
        }

        document.title = `${data.name} - eBairro`;
        renderIssue(data);
    } catch (error) {
        console.error('Error loading issue:', error);
        showMessage('Não foi possível carregar a situação. Tente novamente em instantes.');
    }
}

loadIssue();