// Scripts para as requisições de resolução de situações

const SOLUTION_TABLE = 'solution_request';

const solutionDialog = document.getElementById('solution-dialog');
const solutionForm = document.getElementById('solution-form');
const solutionCancel = document.getElementById('solution-cancel');
const solutionSubmit = document.getElementById('solution-submit');
const solutionStatus = document.getElementById('solution-status');

let currentIssueId = null;
let currentBlock = null;
let pressedOnBackdrop = false;

function showSolutionStatus(text, type) {
    solutionStatus.textContent = text;
    solutionStatus.className = `form-status form-status--${type}`;
    solutionStatus.hidden = false;
}

function hideSolutionStatus() {
    solutionStatus.hidden = true;
    solutionStatus.textContent = '';
}

function normalizeLink(text) {
    if (!text) return null;

    let url = text;
    if (!/^https?:\/\//i.test(url)) {
        const hasOtherScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(url) || /^(javascript|data|vbscript|file|mailto|tel|blob):/i.test(url);
        if (hasOtherScheme) throw new Error('Link scheme not allowed');
        url = 'https://' + url;
    }

    const address = new URL(url);
    if (!address.hostname.includes('.')) throw new Error('Address without a domain');
    return url;
}

function createSolutionRequestBlock(issueId) {
    currentIssueId = issueId;

    const block = document.createElement('div');
    block.className = 'solution-request';

    const caption = document.createElement('p');
    caption.textContent = 'Este problema já foi resolvido?';

    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'btn-submit';
    openButton.textContent = 'Resolvido';
    openButton.setAttribute('aria-haspopup', 'dialog');
    openButton.addEventListener('click', () => {
        hideSolutionStatus();
        solutionDialog.showModal();
    });

    block.append(caption, openButton);
    currentBlock = block;
    return block;
}

solutionCancel.addEventListener('click', () => solutionDialog.close());

solutionDialog.addEventListener('mousedown', (event) => {
    pressedOnBackdrop = event.target === solutionDialog;
});
solutionDialog.addEventListener('click', (event) => {
    if (pressedOnBackdrop && event.target === solutionDialog) solutionDialog.close();
});

solutionDialog.addEventListener('close', () => {
    solutionForm.reset();
    hideSolutionStatus();
});

solutionForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideSolutionStatus();

    const request = {
        person_name: document.getElementById('solution-name').value.trim(),
        description: document.getElementById('solution-description').value.trim(),
        link: null,
        issue_id: currentIssueId,
    };

    if (!request.person_name || !request.description) {
        showSolutionStatus('Preencha o seu nome e a descrição.', 'error');
        return;
    }

    try {
        request.link = normalizeLink(document.getElementById('solution-link').value.trim());
    } catch (error) {
        showSolutionStatus('O link informado não parece válido. Confira e tente de novo.', 'error');
        document.getElementById('solution-link').focus();
        return;
    }

    solutionSubmit.disabled = true;
    const originalText = solutionSubmit.textContent;
    solutionSubmit.textContent = 'Enviando...';

    try {
        const { error } = await db.from(SOLUTION_TABLE).insert(request);
        if (error) throw error;

        solutionDialog.close();

        const confirmation = document.createElement('p');
        confirmation.className = 'form-status form-status--ok';
        confirmation.setAttribute('role', 'status');
        confirmation.textContent = 'Solicitação enviada! Nossa equipe vai analisá-la antes de atualizar a situação.';
        currentBlock.replaceChildren(confirmation);
    } catch (error) {
        console.error('Error sending the solution request:', error);
        showSolutionStatus('Não foi possível enviar a solicitação. Tente novamente em instantes.', 'error');
    } finally {
        solutionSubmit.disabled = false;
        solutionSubmit.textContent = originalText;
    }
});