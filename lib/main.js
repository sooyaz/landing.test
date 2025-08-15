document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contact-form');
    const formMessage = document.getElementById('form-message');

    form.addEventListener('submit', async function(event) {
        event.preventDefault(); // 폼 제출 시 페이지 리로드 방지

        // 폼 데이터 가져오기
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;

        if (!name || !email) {
            formMessage.textContent = '이름과 이메일은 필수 입력 항목입니다.';
            formMessage.classList.remove('hidden');
            formMessage.style.backgroundColor = '#f8d7da';
            formMessage.style.color = '#721c24';
            return;
        }

        try {
            // Firestore에 데이터 저장
            // 'formSubmissions'는 컬렉션(폴더) 이름입니다.
            await window.addDoc(window.collection(window.db, "formSubmissions"), {
                name: name,
                email: email,
                phone: phone,
                timestamp: new Date()
            });

            console.log("폼 데이터가 성공적으로 저장되었습니다.");

            // 성공 메시지 표시
            formMessage.textContent = '제출이 완료되었습니다! 곧 연락드리겠습니다.';
            formMessage.classList.remove('hidden');
            formMessage.style.backgroundColor = '#d4edda';
            formMessage.style.color = '#155724';

            // 폼 초기화
            form.reset();

        } catch (e) {
            console.error("데이터 저장 중 오류 발생: ", e);
            
            // 오류 메시지 표시
            formMessage.textContent = '제출 중 오류가 발생했습니다. 다시 시도해주세요.';
            formMessage.classList.remove('hidden');
            formMessage.style.backgroundColor = '#f8d7da';
            formMessage.style.color = '#721c24';
        }

        // 5초 후에 메시지 숨기기
        setTimeout(() => {
            formMessage.classList.add('hidden');
        }, 5000);
    });
});