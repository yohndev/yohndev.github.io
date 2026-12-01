// The document view shares the laptop's project, technology, and contact sources.
(() => {
  const $ = selector => document.querySelector(selector);
  const make = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  const summaries = {
    rima: 'A Python desktop assistant combining hand gestures, voice commands and local AI conversations. Smoothed mouse control, pinch-and-drag volume adjustment and voice-driven desktop actions.',
    handlens: 'A tutorial-based webcam filter that applies invert, grayscale and blur effects inside a resizable area defined by your fingers.'
  };
  for (const id of ['rima', 'phantom', 'handlens']) {
    const project = window.PORTFOLIO_PROJECTS[id];
    const article = make('article', '', 'simple-project');
    const heading = make('div', '', 'simple-project-heading');
    heading.append(make('h3', project.name), make('span', project.stage.split('·')[0].trim()));
    const tools = make('p', '', 'simple-tools');
    tools.append(make('strong', 'Built with: '), document.createTextNode(project.tags.join(', ')));
    const repository = make('a', 'View repository', 'simple-button');
    repository.href = project.url; repository.target = '_blank'; repository.rel = 'noopener noreferrer';
    repository.setAttribute('aria-label', `View ${project.name} repository on GitHub`);
    const details = make('details', '', 'simple-details');
    const summary = make('summary', 'Why & how I built it', 'simple-button');
    const content = make('div', '', 'simple-project-expanded');
    content.append(make('h4', 'Why I built it'), make('p', project.why), make('h4', 'How I built it'));
    project.how.forEach(text => content.append(make('p', text)));
    content.append(make('h4', 'Key features & controls'));
    const list = make('ul'); project.features.forEach(text => list.append(make('li', text)));
    content.append(list);details.append(summary, content);
    article.append(heading, make('p', project.summary || summaries[id]), tools, repository, details);
    if(project.demo) {
      const demo = make('details', '', 'simple-demo');
      demo.append(make('summary','Watch recorded demo'));
      demo.addEventListener('toggle',()=>{if(demo.open && !demo.querySelector('video')) demo.append(window.PortfolioMedia.createDemo(project));});
      article.append(demo);
    }
    $('#simpleProjects').append(article);
  }
  window.PORTFOLIO_STACK.forEach(group => $('#simpleSkills').append(make('dt', group.name), make('dd', group.items.join(', '))));
  const education = $('.education-row').cloneNode(true);
  $('#simpleEducation').append(education, make('p', $('.education > p').textContent));
  $('#simpleAchievement').append(make('h3', $('.achievements h4').textContent), make('p', $('.achievements > p').textContent));
  document.querySelectorAll('.contact-list li').forEach(item => {
    const link = item.querySelector('a').cloneNode(true);link.className = '';
    const label = item.querySelector('h3').textContent;
    const value = make('dd');value.append(link);
    $('#simpleContacts').append(make('dt', label === 'Gmail' ? 'Email' : label), value);
  });
})();
