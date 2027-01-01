// Outback: draws the shed. P.makeShedDraw gives back HD: HD.frame draws one picture, HD.close the close-up.
P.makeShedDraw = (S, H, A, ui, LK) => P.build('shedDraw', ['room', 'materials', 'light', 'upClose', 'frame'], { S, H, A, ui, LK }).D;
