document.addEventListener('DOMContentLoaded', function() {
    const dataListContainer = document.getElementById('data-list-container');
    const downloadCsvBtn = document.getElementById('download-csv-btn');

    let allSubmissions = []; // Firestore에서 가져온 모든 데이터를 저장할 배열

    // Firestore에서 데이터 실시간으로 가져오기
    const q = window.query(window.collection(window.db, "formSubmissions"), window.orderBy("timestamp", "desc"));
    
    window.onSnapshot(q, (querySnapshot) => {
        dataListContainer.innerHTML = '';
        allSubmissions = []; // 데이터를 새로 불러올 때마다 초기화
        
        if (querySnapshot.empty) {
            dataListContainer.innerHTML = '<p>아직 제출된 데이터가 없습니다.</p>';
            return;
        }

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            allSubmissions.push(data); // 배열에 데이터 추가
            
            // ... (기존 목록 표시 로직) ...
            const dataItem = document.createElement('div');
            dataItem.className = 'data-item';

            dataItem.innerHTML = `
                <h3>${data.name}</h3>
                <p><strong>이메일:</strong> ${data.email}</p>
                <p><strong>전화번호:</strong> ${data.phone ? data.phone : '없음'}</p>
                <p><strong>제출 시각:</strong> ${data.timestamp.toDate().toLocaleString()}</p>
            `;
            dataListContainer.appendChild(dataItem);
        });
    });

    // CSV 다운로드 버튼 클릭 이벤트 리스너
    downloadCsvBtn.addEventListener('click', () => {
        if (allSubmissions.length === 0) {
            alert('다운로드할 데이터가 없습니다.');
            return;
        }

        // 헤더 생성
        const headers = ['이름', '이메일', '전화번호', '제출 시각'];
        
        // 데이터 행 생성
        const rows = allSubmissions.map(item => {
            return [
                item.name,
                item.email,
                item.phone ? item.phone : '',
                item.timestamp.toDate().toLocaleString()
            ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(','); // 특수문자 처리를 위한 escape
        });
        
        // 헤더와 데이터를 결합
        const csvContent = [
            headers.join(','),
            ...rows
        ].join('\n');
        
        // CSV 파일 다운로드 실행
        const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // UTF-8 BOM 추가
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'form_submissions.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    });

    const loginSection = document.getElementById('login-section');
    const dataSection = document.getElementById('data-section');
    const loginForm = document.getElementById('login-form');
    const loginEmailInput = document.getElementById('login-email');
    const loginPasswordInput = document.getElementById('login-password');
    const loginErrorMessage = document.getElementById('login-error-message');
    const logoutBtn = document.getElementById('logout-btn');

    const loadingOverlay = document.getElementById('loading-overlay'); // ⭐ 추가
    
    // ... (기존 CSV 다운로드 관련 변수 및 로직) ...

    let unsubscribeSnapshot = null; // ⭐ 리스너 해제 함수를 저장할 변수

    // 인증 상태 변화 감지
    window.onAuthStateChanged(window.auth, (user) => {
        if (user) {
            // 사용자가 로그인됨
            loginSection.classList.add('hidden');
            dataSection.classList.remove('hidden');
            fetchData(); // 데이터 불러오기 함수 호출
        } else {
            // 사용자가 로그아웃됨
            loginSection.classList.remove('hidden');
            dataSection.classList.add('hidden');
            dataListContainer.innerHTML = ''; // 데이터 목록 초기화
            
            // ⭐ 로그아웃 시 리스너 해제
            if (unsubscribeSnapshot) {
                unsubscribeSnapshot();
                unsubscribeSnapshot = null; // 변수 초기화
            }
        }
    });

    // 로그인 폼 제출 이벤트
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = loginEmailInput.value;
        const password = loginPasswordInput.value;

        // ⭐ 로그인 호출 전에 로딩창 표시
        loadingOverlay.classList.remove('hidden');


        try {
            await window.signInWithEmailAndPassword(window.auth, email, password);
            // 로그인 성공 시 onAuthStateChanged가 호출됨
            loginErrorMessage.classList.add('hidden');
        } catch (error) {
            console.error(error.code, error.message);
            loginErrorMessage.textContent = '로그인 실패: 이메일 또는 비밀번호를 확인하세요.';
            loginErrorMessage.classList.remove('hidden');
        } finally {
            // ⭐ 로그인 성공/실패와 관계없이 로딩창 숨기기
            loadingOverlay.classList.add('hidden');
        }
    });

    // 로그아웃 버튼 클릭 이벤트
    logoutBtn.addEventListener('click', async () => {
        try {
            await window.signOut(window.auth);
            // 로그아웃 성공 시 onAuthStateChanged가 호출됨
        } catch (error) {
            console.error("로그아웃 실패:", error);
        }
    });
    
    // Firestore 데이터 불러오기 함수
    const fetchData = () => {
        const q = window.query(window.collection(window.db, "formSubmissions"), window.orderBy("timestamp", "desc"));
        
        // ⭐ onSnapshot이 반환하는 해제 함수를 변수에 저장
        unsubscribeSnapshot = window.onSnapshot(q, (querySnapshot) => {
            dataListContainer.innerHTML = '';
            allSubmissions = [];
            
            if (querySnapshot.empty) {
                dataListContainer.innerHTML = '<p>아직 제출된 데이터가 없습니다.</p>';
                return;
            }

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                allSubmissions.push(data);
                
                const dataItem = document.createElement('div');
                dataItem.className = 'data-item';
                dataItem.innerHTML = `
                    <h3>${data.name}</h3>
                    <p><strong>이메일:</strong> ${data.email}</p>
                    <p><strong>전화번호:</strong> ${data.phone ? data.phone : '없음'}</p>
                    <p><strong>제출 시각:</strong> ${data.timestamp.toDate().toLocaleString()}</p>
                `;
                dataListContainer.appendChild(dataItem);
            });
        });
    };
});