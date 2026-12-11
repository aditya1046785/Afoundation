let frequency = 'once';
const amount = document.querySelector('#amount');

document.querySelectorAll('#frequency button').forEach(b => b.onclick = () => {
    frequency = b.dataset.value;
    document.querySelectorAll('#frequency button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelector('#frequency-note').textContent = frequency === 'monthly'
        ? 'A recurring monthly contribution; authorization required at checkout.'
        : 'A single contribution.';
});

document.querySelectorAll('#amounts button').forEach(b => b.onclick = () => {
    amount.value = b.dataset.value;
    syncAmount();
});

function syncAmount() {
    document.querySelectorAll('#amounts button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.value === amount.value)));
}
amount.oninput = syncAmount;

document.querySelectorAll('[data-cause]').forEach(a => a.onclick = () => {
    document.querySelector('#cause').value = a.dataset.cause;
});

document.querySelector('#donation').onsubmit = e => {
    e.preventDefault();
    document.querySelector('#summary').textContent = '₹' + Number(amount.value).toLocaleString('en-IN')
        + (frequency === 'monthly' ? ' every month' : ' once')
        + ' · ' + document.querySelector('#cause').value;
    document.querySelector('#home').hidden = true;
    document.querySelector('#checkout').hidden = false;
    document.querySelector('#mobilebar').hidden = true;
    document.querySelector('#confirmation').hidden = true;
    document.querySelector('#checkout').focus();
    window.scrollTo(0, 0);
};

document.querySelector('#back').onclick = () => {
    document.querySelector('#checkout').hidden = true;
    document.querySelector('#home').hidden = false;
    document.querySelector('#mobilebar').hidden = false;
    document.querySelector('#give').scrollIntoView();
    document.querySelector('#cause').focus();
};

document.querySelector('#simulate').onclick = () => {
    document.querySelector('#confirmation').hidden = false;
};

document.querySelectorAll('header a').forEach(a => a.addEventListener('click', () => {
    document.querySelector('#checkout').hidden = true;
    document.querySelector('#home').hidden = false;
    document.querySelector('#mobilebar').hidden = false;
}));
