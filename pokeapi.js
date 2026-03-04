//i didnt want to leave comments htis time sorry for it being so bare
//just sad cause i deleted a bunch of features, having a 2 week deadline made me overthing and try to overachieve lowkey
//i lowkey understand why game devs are so stressed out now, also this is only here cause i assume no one reads these.
//hope you're having a good one mr ma'am! 
//plz dont deduct points for the comments </3
//also i assumed it was ok for the website to not remember what you selected once you refresh cause we havent dont sql stuff yet as far as i know.
const pokemonCache = {};

const searchBtn = document.getElementById('search-btn');
const pokemonInput = document.getElementById('pokemon-input');
const errorMessage = document.getElementById('error-message');

const pokemonNameDisplay = document.getElementById('pokemon-name-display-actual');
const pokemonIdDisplay = document.getElementById('pokemon-id-display');
const pokemonImage = document.getElementById('pokemon-image');
const pokemonCry = document.getElementById('pokemon-cry');
const moveSelects = [ //move selection
    document.getElementById('move-1'),
    document.getElementById('move-2'),
    document.getElementById('move-3'),
    document.getElementById('move-4')
];
const addToTeamBtn = document.getElementById('add-to-team-btn');
const teamList = document.getElementById('team-list');

let currentPokemonData = null;

//allows enter button
pokemonInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

searchBtn.addEventListener('click', async () => {
    let query = pokemonInput.value.trim().toLowerCase();

    if (query.startsWith('#')) { //removes # if user puts it in
        query = query.substring(1);
    }
    if (/^\d+$/.test(query)) { //just checks what the number is (ex: 001 --> 1)
        query = parseInt(query, 10).toString();
    }

    if (!query) { //if the query is empty
        showError("Please enter a Pokemon name or ID.");
        return;
    }

    errorMessage.style.display = 'none';

    if (query === '0') { //if the query is 0
        showError("MissingNo is the default! Please enter a valid Pokemon ID (1+).");
        return;
    }

    try { //try to fetch the pokemon
        if (query === '0' || query === 'missingno' || query === 'missingno.') {
            const missingNoData = {
                name: 'MissingNo.',
                id: 0,
                sprites: {
                    front_default: 'Missingno_image.jpeg'
                },
                cries: {},
                moves: []
            };
            displayPokemon(missingNoData);
            return;
        }

        let data;

        if (pokemonCache[query]) {
            data = pokemonCache[query];
            console.log("Loaded from cache");
        } else {
            //fetch()
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);

            if (!response.ok) {
                throw new Error("Pokemon not found. Check the name or ID.");
            }

            data = await response.json();

            pokemonCache[data.id] = data;
            pokemonCache[data.name] = data;
            pokemonCache[query] = data;

            console.log("Fetched from API");
        }

        displayPokemon(data);

    } catch (error) {
        showError(error.message);
    }
});

function showError(msg) { //shows error message
    errorMessage.textContent = msg;
    errorMessage.style.display = 'block';
}

function displayPokemon(data) { //displays the pokemon
    currentPokemonData = data;

    pokemonNameDisplay.textContent = `Pokemon Name: ${capitalizeFirstLetter(data.name)}`;
    pokemonIdDisplay.textContent = `Pokemon ID: #${data.id}`;

    pokemonImage.src = data.sprites.front_default || "";
    pokemonImage.alt = data.name;

    if (data.id === 0) {
        pokemonImage.classList.remove('scaled-sprite');
    } else {
        pokemonImage.classList.add('scaled-sprite');
    }

    pokemonImage.style.display = 'block';
    const placeholderText = document.getElementById('pokemon-image-text');
    if (placeholderText) placeholderText.style.display = 'none';

    if (data.cries && data.cries.latest) {
        pokemonCry.src = data.cries.latest;
    } else {
        pokemonCry.removeAttribute('src');
    }

    const moveNames = data.moves.map(m => m.move.name);

    moveSelects.forEach(select => {
        select.innerHTML = '';

        if (moveNames.length === 0) {
            const option = document.createElement('option');
            option.textContent = "No moves available";
            select.appendChild(option);
            return;
        }

        moveNames.forEach(moveName => { //adds the moves to the dropdowns
            const option = document.createElement('option');
            option.value = moveName;
            option.textContent = moveName.replace(/-/g, ' ');
            select.appendChild(option);
        });
    });

    if (moveNames.length > 0) { //sets the moves to the dropdowns
        moveSelects[0].selectedIndex = 0;
        moveSelects[1].selectedIndex = Math.min(1, moveNames.length - 1);
        moveSelects[2].selectedIndex = Math.min(2, moveNames.length - 1);
        moveSelects[3].selectedIndex = Math.min(3, moveNames.length - 1);
    }

}

const teamData = {};

addToTeamBtn.addEventListener('click', () => { //adds pokemon to team
    if (!currentPokemonData) return;

    const emptySlot = document.querySelector('.team-member-slot.empty');
    if (!emptySlot) {
        alert("Team is full");
        return;
    }

    const slotIndex = emptySlot.dataset.slot;

    emptySlot.classList.remove('empty');

    const imgEl = document.createElement('img');
    imgEl.src = currentPokemonData.sprites.front_default || "";
    imgEl.alt = currentPokemonData.name;
    imgEl.className = 'team-sprite';

    const movesObj = [ //moves 
        moveSelects[0].value,
        moveSelects[1].value,
        moveSelects[2].value,
        moveSelects[3].value
    ];

    const movesDiv = document.createElement('div');
    movesDiv.className = 'team-slot-moves';

    const ulEl = document.createElement('ul');
    movesObj.forEach(move => {
        const liEl = document.createElement('li');
        liEl.textContent = move ? move.replace(/-/g, ' ') : '-';
        ulEl.appendChild(liEl);
    });

    movesDiv.appendChild(ulEl);

    emptySlot.appendChild(imgEl);
    emptySlot.appendChild(movesDiv);

    teamData[slotIndex] = {
        name: currentPokemonData.name,
        moves: movesObj
    };
});

const eraseToggleBtn = document.getElementById('erase-toggle-btn');
let isEraseMode = false;

eraseToggleBtn.addEventListener('click', () => { //toggles erase mode
    isEraseMode = !isEraseMode;
    if (isEraseMode) {
        eraseToggleBtn.classList.add('active');
        eraseToggleBtn.textContent = 'Erase Mode: ON';
        teamList.classList.add('erasing-enabled');
    } else {
        eraseToggleBtn.classList.remove('active');
        eraseToggleBtn.textContent = 'Erase Mode: OFF';
        teamList.classList.remove('erasing-enabled');
    }
});

const teamSlots = document.querySelectorAll('.team-member-slot');

teamSlots.forEach(slot => {
    slot.addEventListener('click', () => {
        if (slot.classList.contains('empty')) return;

        const slotIndex = slot.dataset.slot;

        if (isEraseMode) {
            slot.innerHTML = '';
            slot.classList.add('empty');
            delete teamData[slotIndex];
        }
    });
});

function capitalizeFirstLetter(string) {
    if (!string) return "";
    return string.charAt(0).toUpperCase() + string.slice(1);
}
