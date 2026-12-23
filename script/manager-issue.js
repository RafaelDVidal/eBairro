// Scripts de detalhamentos de situações para gestores

const MANAGER_DETAIL_COLUMNS = 'id, created_at, name, description, link, state, municipality, location, reference_point, person_name, solved, published, rejected';
const REQUEST_COLUMNS = 'id, created_at, person_name, description, link';

const ACTION_VALUES = {
    publish: { published: true, rejected: false },
    reject: { published: false, rejected: true, solved: false },
    markSolved: { solved: true },
    markPending: { solved: false },
};

const issueContent = document.getElementById('issue-content');
const backLink = document.getElementById('back-link');

function showMessage(text) {
    const message = document.createElement('p');
    message.className = 'state-message';
    message.textContent = text;
    issueContent.replaceChildren(message);
}

function showActionError(text) {
    const error = issueContent.querySelector('.action-error');
    error.textContent = text;
    error.hidden = false;
}

function setButtonsDisabled(disabled) {
    issueContent.querySelectorAll('.btn-action').forEach((button) => {
        button.disabled = disabled || button.dataset.locked === 'true';
    });
}

async function applyAction(issueId, action) {
    setButtonsDisabled(true);
    issueContent.querySelector('.action-error').hidden = true;

    try {
        const { data, error } = await db
            .from('issues')
            .update(ACTION_VALUES[action])
            .eq('id', issueId)
            .select('id');
        if (error) throw error;
        if (!data || data.length !== 1) throw new Error('A situação não foi atualizada');

        window.location.reload();
    } catch (error) {
        console.error('Erro ao atualizar a situação:', error);
        showActionError('Não foi possível atualizar a situação. Tente novamente em instantes.');
        setButtonsDisabled(false);
    }
}

function createActionButton(label, variant, issueId, action, locked = false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `btn-action btn-action--${variant}`;
    button.textContent = label;
    if (locked) {
        button.disabled = true;
        button.dataset.locked = 'true';
    }
    button.addEventListener('click', () => applyAction(issueId, action));
    return button;
}

function createNote(text) {
    const note = document.createElement('p');
    note.className = 'action-note';
    note.textContent = text;
    return note;
}

function createGroup(title) {
    const group = document.createElement('section');
    group.className = 'action-group';

    const heading = document.createElement('h2');
    heading.className = 'action-title';
    heading.textContent = title;
    group.append(heading);
    return group;
}

function createPublicationGroup(issue) {
    const group = createGroup('Publicação');

    const buttons = document.createElement('div');
    buttons.className = 'action-buttons';
    if (!issue.published) buttons.append(createActionButton('Publicar', 'publish', issue.id, 'publish'));
    if (!issue.rejected) buttons.append(createActionButton('Rejeitar', 'reject', issue.id, 'reject'));
    group.append(buttons);

    if (issue.published && issue.solved) {
        group.append(createNote('Ao rejeitar, a situação também volta para pendente.'));
    }
    return group;
}

function createRequestCard(request) {
    const item = document.createElement('li');
    item.className = 'request-card';

    const person = document.createElement('strong');
    person.className = 'request-person';
    person.textContent = request.person_name;

    const date = document.createElement('span');
    date.className = 'request-date';
    date.textContent = formatDate(request.created_at);

    const header = document.createElement('div');
    header.className = 'request-card-header';
    header.append(person, date);

    const description = document.createElement('p');
    description.className = 'request-description';
    description.textContent = request.description;

    item.append(header, description);

    if (request.link) {
        const link = document.createElement('p');
        link.className = 'request-link';
        link.append(createLink(request.link));
        item.append(link);
    }
    return item;
}

function createRequestsBlock(requests) {
    const block = document.createElement('div');

    if (requests === null) {
        block.append(createNote('Não foi possível carregar as solicitações de resolvido.'));
        return block;
    }
    if (requests.length === 0) {
        block.append(createNote('Nenhuma solicitação de resolvido para esta situação.'));
        return block;
    }

    const heading = document.createElement('h3');
    heading.className = 'request-heading';
    heading.textContent = `Solicitações de resolvido (${requests.length})`;

    const list = document.createElement('ul');
    list.className = 'request-list';
    list.append(...requests.map(createRequestCard));

    block.append(heading, list);
    return block;
}

function createStatusGroup(issue, requests) {
    const group = createGroup('Situação');
    const buttons = document.createElement('div');
    buttons.className = 'action-buttons';

    if (issue.solved) {
        group.append(createNote('Esta situação está marcada como resolvida.'));
        buttons.append(createActionButton('Pendente', 'pending', issue.id, 'markPending'));
        group.append(buttons);
        return group;
    }

    group.append(createRequestsBlock(requests));
    buttons.append(createActionButton('Resolvido', 'solve', issue.id, 'markSolved', !issue.published));
    group.append(buttons);
    if (!issue.published) {
        group.append(createNote('Publique a situação para poder marcá-la como resolvida.'));
    }
    return group;
}

function renderIssue(issue, requests) {
    const title = document.createElement('h1');
    title.textContent = issue.name;

    const badges = document.createElement('div');
    badges.className = 'badge-row';
    badges.append(createPublicationBadge(issue), createStatusBadge(issue.solved));

    const details = document.createElement('dl');
    details.className = 'detail-list';
    addDetail(details, 'Endereço', issue.location);
    if (issue.reference_point) addDetail(details, 'Ponto de referência', issue.reference_point);
    addDetail(details, 'Descrição', issue.description, 'detail-text');
    if (issue.link) addDetail(details, 'Link', createLink(issue.link));
    addDetail(details, 'Enviado por', issue.person_name);
    addDetail(details, 'Relatado em', formatDate(issue.created_at));
    addDetail(details, 'Código', `#${issue.id}`);

    const actionError = document.createElement('p');
    actionError.className = 'form-status form-status--error action-error';
    actionError.setAttribute('role', 'alert');
    actionError.hidden = true;

    issueContent.replaceChildren(
        title,
        createPlaceLine(issue.state, issue.municipality),
        badges,
        details,
        createPublicationGroup(issue),
        createStatusGroup(issue, requests),
        actionError
    );
}

async function loadRequests(issueId) {
    try {
        const { data, error } = await db
            .from('solution_request')
            .select(REQUEST_COLUMNS)
            .eq('issue_id', issueId)
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Erro ao carregar as solicitações de resolvido:', error);
        return null;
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
            .select(MANAGER_DETAIL_COLUMNS)
            .eq('id', id)
            .maybeSingle();
        if (error) throw error;

        if (!data) {
            showMessage('Situação não encontrada.');
            return;
        }

        const requests = data.solved ? [] : await loadRequests(data.id);

        document.title = `${data.name} - eBairro`;
        renderIssue(data, requests);
    } catch (error) {
        console.error('Erro ao carregar a situação:', error);
        showMessage('Não foi possível carregar a situação. Tente novamente em instantes.');
    }
}

backLink.addEventListener('click', (event) => {
    if (document.referrer.includes('manager.html')) {
        event.preventDefault();
        window.history.back();
    }
});

managerAccess.then((allowed) => {
    if (allowed) loadIssue();
});