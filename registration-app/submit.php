<?php
// Receives the registration form, validates it on the server and
// returns a formatted summary. Nothing is stored.
 
function clean(string $value): string {
    return trim(preg_replace('/\s+/', ' ', $value));
}
 
function esc(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}
 
function validate(array $in): array {
    $errors = [];
    $d = [];
 
    $d['name'] = clean($in['name'] ?? '');
    if (!preg_match("/^[A-Za-z][A-Za-z .'-]{2,59}$/", $d['name'])) {
        $errors[] = 'Name must be 3 to 60 letters.';
    }
 
    $d['usn'] = strtoupper(clean($in['usn'] ?? ''));
    if (!preg_match('/^1MV\d{2}[A-Z]{2}\d{3}$/', $d['usn'])) {
        $errors[] = 'USN must look like 1MV24CS000.';
    }
 
    $d['email'] = clean($in['email'] ?? '');
    if (!filter_var($d['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Email address is not valid.';
    }
 
    $d['phone'] = clean($in['phone'] ?? '');
    if (!preg_match('/^[6-9]\d{9}$/', $d['phone'])) {
        $errors[] = 'Mobile number must be 10 digits starting with 6 to 9.';
    }
 
    $d['dob'] = clean($in['dob'] ?? '');
    $dob = DateTime::createFromFormat('Y-m-d', $d['dob']);
    if (!$dob || $dob->format('Y-m-d') !== $d['dob'] || $dob > new DateTime('today')) {
        $errors[] = 'Date of birth is not valid.';
        $d['age'] = null;
    } else {
        $d['age'] = $dob->diff(new DateTime('today'))->y;
        if ($d['age'] < 15 || $d['age'] > 60) {
            $errors[] = 'Age must be between 15 and 60 years.';
        }
    }
 
    $d['gender'] = clean($in['gender'] ?? '');
    if (!in_array($d['gender'], ['Male', 'Female', 'Other'], true)) {
        $errors[] = 'Select a gender.';
    }
 
    $branches = [
        'Computer Science and Engineering',
        'Information Science and Engineering',
        'Electronics and Communication Engineering',
        'Mechanical Engineering',
        'Civil Engineering',
    ];
    $d['branch'] = clean($in['branch'] ?? '');
    if (!in_array($d['branch'], $branches, true)) {
        $errors[] = 'Select a valid branch.';
    }
 
    $d['semester'] = clean($in['semester'] ?? '');
    if (!preg_match('/^[1-8]$/', $d['semester'])) {
        $errors[] = 'Select a valid semester.';
    }
 
    $allowed = ['Web Development', 'Data Science', 'Cyber Security', 'Cloud Computing'];
    $tracks = is_array($in['tracks'] ?? null) ? $in['tracks'] : [];
    $d['tracks'] = array_values(array_intersect($allowed, $tracks));
    if (!$d['tracks']) {
        $errors[] = 'Choose at least one workshop track.';
    }
 
    $d['address'] = clean($in['address'] ?? '');
    if (!preg_match('/^.{10,200}$/us', $d['address'])) {
        $errors[] = 'Address must be 10 to 200 characters.';
    }
 
    if (($in['agree'] ?? '') !== 'yes') {
        $errors[] = 'You must confirm the information is correct.';
    }
 
    return [$d, $errors];
}
 
function summary_html(array $d): string {
    $id = 'REG-' . date('Y') . '-' . strtoupper(substr(md5($d['usn'] . microtime()), 0, 6));
    $tracks = '';
    foreach ($d['tracks'] as $t) {
        $tracks .= '<span class="tag">' . esc($t) . '</span>';
    }
    $dob = (new DateTime($d['dob']))->format('d F Y');
    $when = date('d F Y, h:i A');
 
    $rows = [
        'Full name'        => esc($d['name']),
        'USN'              => esc($d['usn']),
        'Email'            => esc($d['email']),
        'Mobile number'    => esc($d['phone']),
        'Date of birth'    => esc($dob) . ' (' . (int)$d['age'] . ' years)',
        'Gender'           => esc($d['gender']),
        'Branch'           => esc($d['branch']),
        'Semester'         => esc($d['semester']),
        'Workshop tracks'  => $tracks,
        'Address'          => nl2br(esc($d['address'])),
        'Submitted on'     => esc($when),
    ];
 
    $html  = '<h2>Registration Summary</h2>';
    $html .= '<div class="banner"><div class="tick">&#10003;</div>'
           . '<div>Registration successful</div>'
           . '<div class="regid">' . esc($id) . '</div></div>';
    $html .= '<table class="summary">';
    foreach ($rows as $label => $value) {
        $html .= '<tr><th>' . esc($label) . '</th><td>' . $value . '</td></tr>';
    }
    $html .= '</table>';
    $html .= '<div class="actions"><button type="button" class="btn" id="printBtn">Print</button>'
           . '<button type="button" class="btn alt" id="newBtn">New registration</button></div>';
    return $html;
}
 
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit('This page accepts form submissions only.');
}
 
[$data, $errors] = validate($_POST);
$ajax = ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'XMLHttpRequest';
 
if ($ajax) {
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode($errors ? ['ok' => false, 'errors' => $errors]
                             : ['ok' => true, 'html' => summary_html($data)]);
    exit;
}
 
// Fallback when JavaScript is off: render a full page
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Registration Summary</title>
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<header><h1>Technical Workshop Registration</h1></header>
<main>
<section class="card">
<?php if ($errors): ?>
  <h2>Registration failed</h2>
  <div class="errlist"><ul>
  <?php foreach ($errors as $e): ?><li><?= esc($e) ?></li><?php endforeach; ?>
  </ul></div>
  <div class="actions"><a class="btn" href="index.html">Go back</a></div>
<?php else: ?>
  <?= summary_html($data) ?>
<?php endif; ?>
</section>
</main>
</body>
</html>
