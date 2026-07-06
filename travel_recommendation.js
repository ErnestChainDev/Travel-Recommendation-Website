document.addEventListener('DOMContentLoaded', () => {
	const searchInput = document.getElementById('searchInput');
	const searchBtn = document.getElementById('searchBtn');
	const resetBtn = document.getElementById('resetBtn');
	const resultsGrid = document.getElementById('resultsGrid');
	const searchContainer = document.getElementById('searchContainer');

	let travelData = null;

	// Load JSON data
	fetch('travel_recommendation_api.json')
		.then(res => res.json())
		.then(data => {
			travelData = data;
			console.log('Loaded travel data', travelData);
		})
		.catch(err => {
			console.error('Failed to load travel_recommendation_api.json', err);
		});

	function clearResults(){
		resultsGrid.innerHTML = '';
		searchInput.value = '';
	}

	resetBtn.addEventListener('click', () => {
		clearResults();
	});

	// Map placeholder image markers to reasonable Unsplash searches
	function getImageUrl(item){
		if (!item || !item.imageUrl) return 'https://source.unsplash.com/400x300/?travel';
		const placeholder = 'enter_your_image';
		if (item.imageUrl.toLowerCase().includes(placeholder)){
			// pick a reasonable keyword from the name
			const q = encodeURIComponent(item.name.split(',')[0]);
			return `https://source.unsplash.com/600x400/?${q}`;
		}
		return item.imageUrl;
	}

	function renderCards(items){
		resultsGrid.innerHTML = '';
		if (!items || items.length === 0){
			resultsGrid.innerHTML = '<p>No recommendations found.</p>';
			return;
		}

		items.forEach(it => {
			const card = document.createElement('div');
			card.className = 'card';
			const img = document.createElement('img');
			img.src = getImageUrl(it);
			img.alt = it.name;
			const c = document.createElement('div');
			c.className = 'content';
			c.innerHTML = `<strong>${it.name}</strong><p style="margin-top:8px">${it.description || ''}</p>`;
			card.appendChild(img);
			card.appendChild(c);
			resultsGrid.appendChild(card);
		});
	}

	function showCountryTime(countryName){
		const timeZones = {
			'australia': 'Australia/Sydney',
			'japan': 'Asia/Tokyo',
			'brazil': 'America/Sao_Paulo',
			'united states': 'America/New_York'
		};
		const tz = timeZones[countryName.toLowerCase()];
		if (!tz) return null;
		const options = { timeZone: tz, hour12: true, hour: 'numeric', minute: 'numeric', second: 'numeric' };
		return new Date().toLocaleTimeString('en-US', options);
	}

	function searchAndRender(query){
		if (!travelData) return;
		const q = query.trim().toLowerCase();
		if (!q){ renderCards([]); return; }

		// match beaches
		if (q.includes('beach')){
			renderCards(travelData.beaches || []);
			return;
		}

		// match temples
		if (q.includes('temple')){
			renderCards(travelData.temples || []);
			return;
		}

		// match country names
		const country = (travelData.countries || []).find(c => c.name.toLowerCase() === q || c.name.toLowerCase().includes(q));
		if (country){
			// show cities for that country
			const items = (country.cities || []).map(city => ({ name: city.name, imageUrl: city.imageUrl, description: city.description }));
			renderCards(items);
			const tz = showCountryTime(country.name);
			if (tz){
				const info = document.createElement('div');
				info.style.marginTop = '12px';
				info.textContent = `Current time in ${country.name}: ${tz}`;
				resultsGrid.prepend(info);
			}
			return;
		}

		// fallback: try partial matches across cities, beaches, temples
		const matches = [];
		(travelData.beaches || []).forEach(b => { if (b.name.toLowerCase().includes(q) || (b.description||'').toLowerCase().includes(q)) matches.push(b); });
		(travelData.temples || []).forEach(t => { if (t.name.toLowerCase().includes(q) || (t.description||'').toLowerCase().includes(q)) matches.push(t); });
		(travelData.countries || []).forEach(c => { (c.cities||[]).forEach(city => { if (city.name.toLowerCase().includes(q) || (city.description||'').toLowerCase().includes(q)) matches.push({ name: city.name, imageUrl: city.imageUrl, description: city.description }); }); });

		renderCards(matches);
	}

	searchBtn.addEventListener('click', () => {
		const q = searchInput.value || '';
		searchAndRender(q);
	});

	// Hide search bar on About/Contact sections
	function updateSearchVisibility(){
		const hash = location.hash || '#home';
		if (hash === '#about' || hash === '#contact'){
			searchContainer.style.display = 'none';
		} else {
			searchContainer.style.display = 'flex';
		}
	}
	window.addEventListener('hashchange', updateSearchVisibility);
	updateSearchVisibility();

	// contact form
	const contactForm = document.getElementById('contactForm');
	contactForm.addEventListener('submit', (e) => {
		e.preventDefault();
		alert('Thank you! Your message has been received.');
		contactForm.reset();
	});
});
