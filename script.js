// 等待DOM加载完成
window.addEventListener('DOMContentLoaded', function() {
    // 添加滚动动画效果
    const sections = document.querySelectorAll('section');
    
    // 检测元素是否在视口中
    function isInViewport(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }
    
    // 为元素添加淡入动画
    function fadeInOnScroll() {
        sections.forEach(section => {
            if (isInViewport(section)) {
                section.style.opacity = '1';
                section.style.transform = 'translateY(0)';
            }
        });
    }
    
    // 设置初始样式
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    
    // 初始检查
    fadeInOnScroll();
    
    // 监听滚动事件
    window.addEventListener('scroll', fadeInOnScroll);
    
    // 窗口大小改变时重新检查
    window.addEventListener('resize', fadeInOnScroll);
});