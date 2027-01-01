// Outback: draws the opal field. It’s part of the town, so this only adds F.under, F.show, F.over and the rest to T.field for js/town to call.
P.fieldDraw = (S, T, A, ui, LK) => P.build('opalDraw', ['diggings', 'gem', 'field'], { S, T, A, ui, LK });
