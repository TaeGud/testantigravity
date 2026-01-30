/**
 * 포트폴리오 웹사이트 인터랙션 스크립트
 * 스크롤 애니메이션 및 부드러운 사용자 경험 구현
 */

// DOM 로드 완료 시 실행
document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  initSmoothScroll();
  initNavbarScroll();
});

/**
 * 스크롤 기반 애니메이션 초기화
 * Intersection Observer를 사용하여 요소가 뷰포트에 들어올 때 애니메이션 실행
 */
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  // 애니메이션을 적용할 모든 요소 관찰
  const animatedElements = document.querySelectorAll('.fade-in-up');
  animatedElements.forEach(element => {
    observer.observe(element);
  });
}

/**
 * 부드러운 스크롤 네비게이션 구현
 * 네비게이션 링크 클릭 시 해당 섹션으로 부드럽게 스크롤
 */
function initSmoothScroll() {
  const navLinks = document.querySelectorAll('a[href^="#"]');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      
      const targetId = link.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      
      if (targetSection) {
        const offsetTop = targetSection.offsetTop - 80; // 네비게이션 바 높이 고려
        
        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
      }
    });
  });
}

/**
 * 스크롤 시 네비게이션 바 스타일 변경
 * 스크롤 위치에 따라 네비게이션 바에 배경 추가
 */
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  let lastScrollY = window.scrollY;
  
  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    
    if (currentScrollY > 100) {
      navbar.style.background = 'rgba(15, 12, 41, 0.95)';
      navbar.style.backdropFilter = 'blur(10px)';
      navbar.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.2)';
    } else {
      navbar.style.background = 'transparent';
      navbar.style.backdropFilter = 'none';
      navbar.style.boxShadow = 'none';
    }
    
    lastScrollY = currentScrollY;
  });
}

/**
 * 현재 활성 섹션에 따라 네비게이션 링크 하이라이트
 */
function highlightActiveSection() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 150;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');
      
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  });
}

/**
 * 프로젝트 카드 호버 시 3D 틸트 효과 (선택적)
 */
function init3DTiltEffect() {
  const cards = document.querySelectorAll('.project-card, .contact-card');
  
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = (y - centerY) / 10;
      const rotateY = (centerX - x) / 10;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
    });
  });
}

/**
 * 스킬 아이콘 순차적 애니메이션
 */
function animateSkillIcons() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const skillItems = entry.target.querySelectorAll('.skill-item');
        skillItems.forEach((item, index) => {
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'translateY(0) scale(1)';
          }, index * 100);
        });
      }
    });
  }, { threshold: 0.3 });
  
  const skillsGrid = document.querySelector('.skills-grid');
  if (skillsGrid) {
    // 초기 스타일 설정
    const skillItems = skillsGrid.querySelectorAll('.skill-item');
    skillItems.forEach(item => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(20px) scale(0.9)';
      item.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
    });
    
    observer.observe(skillsGrid);
  }
}

/**
 * 페이지 로드 시 초기화 실행
 */
window.addEventListener('load', () => {
  // 추가 애니메이션 초기화 (선택적)
  animateSkillIcons();
  highlightActiveSection();
  
  // 성능 최적화를 위해 3D 틸트는 데스크톱에서만 활성화
  if (window.innerWidth > 768) {
    init3DTiltEffect();
  }
});

/**
 * 스크롤 진행률 표시 (선택적 기능)
 */
function createScrollProgressBar() {
  const progressBar = document.createElement('div');
  progressBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 0%;
    height: 3px;
    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    z-index: 9999;
    transition: width 0.1s ease-out;
  `;
  document.body.appendChild(progressBar);
  
  window.addEventListener('scroll', () => {
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (window.scrollY / windowHeight) * 100;
    progressBar.style.width = scrolled + '%';
  });
}

// 스크롤 진행률 바 생성
createScrollProgressBar();
