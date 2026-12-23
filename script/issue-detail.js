// Scripts de listagens e filtros de situações

const DETAIL_COLUMNS = 'id, created_at, name, description, link, state, municipality, location, reference_point, solved';

const issueContent = document.getElementById('issue-content');

function showMessage(text) {
    const message = document.createElement('p');
    message.className = 'state-message';
    message.textContent = text;
    issueContent.replaceChildren(message);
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
    addDetail(details, 'Relatado em', formatDate(issue.created_at));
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
        console.error('Erro ao carregar situação:', error);
        showMessage('Não foi possível carregar a situação. Tente novamente em instantes.');
    }
}

loadIssue();