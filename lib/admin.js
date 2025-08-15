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
});