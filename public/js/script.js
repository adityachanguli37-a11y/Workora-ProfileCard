/**
 * WORKORA USER PROFILE CARD GENERATOR - CLIENT ENHANCEMENTS
 * Progressive enhancement for live skill preview and form interaction.
 */

document.addEventListener('DOMContentLoaded', () => {
  const skillsInput = document.getElementById('skills');
  const skillsPreviewContainer = document.getElementById('skillsPreviewContainer');
  const skillsPreviewList = document.getElementById('skillsPreviewList');
  const profileForm = document.getElementById('profileForm');
  const submitBtn = document.getElementById('submitBtn');

  // Live Skills Tag Preview
  if (skillsInput && skillsPreviewContainer && skillsPreviewList) {
    const updateSkillsPreview = () => {
      const val = skillsInput.value;
      if (!val || !val.trim()) {
        skillsPreviewContainer.style.display = 'none';
        skillsPreviewList.innerHTML = '';
        return;
      }

      // Split comma separated, trim, deduplicate
      const rawSkills = val.split(',');
      const seen = new Set();
      const skills = [];

      for (let s of rawSkills) {
        const trimmed = s.trim();
        if (trimmed && !seen.has(trimmed.toLowerCase())) {
          seen.add(trimmed.toLowerCase());
          skills.push(trimmed);
        }
      }

      if (skills.length > 0) {
        skillsPreviewContainer.style.display = 'block';
        skillsPreviewList.innerHTML = skills
          .map(skill => `<span class="skill-pill skill-pill-small">${escapeHtml(skill)}</span>`)
          .join('');
      } else {
        skillsPreviewContainer.style.display = 'none';
      }
    };

    skillsInput.addEventListener('input', updateSkillsPreview);
    // Initial check if pre-filled
    updateSkillsPreview();
  }

  // Submit button loading animation
  if (profileForm && submitBtn) {
    profileForm.addEventListener('submit', () => {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="btn-icon">⚡</span> Processing Server-Side...`;
    });
  }

  // Utility HTML Escape
  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
});
